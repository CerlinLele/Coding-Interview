create table public.consultations (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references auth.users (id) on delete cascade,
  first_name text not null,
  last_name text not null,
  reason text not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'scheduled'
    check (status in ('scheduled', 'completed', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint consultations_valid_interval check (starts_at < ends_at),
  constraint consultations_first_name_valid check (
    first_name = btrim(first_name)
    and char_length(first_name) between 1 and 80
    and first_name !~ '[[:cntrl:]]'
  ),
  constraint consultations_last_name_valid check (
    last_name = btrim(last_name)
    and char_length(last_name) between 1 and 80
    and last_name !~ '[[:cntrl:]]'
  ),
  constraint consultations_reason_valid check (
    reason = btrim(reason)
    and char_length(reason) between 1 and 1000
    and reason !~ '[[:cntrl:]]'
  )
);

alter table public.consultations enable row level security;

revoke all on public.consultations from anon, authenticated;
grant select on public.consultations to authenticated;
grant insert (student_id, first_name, last_name, reason, starts_at, ends_at)
  on public.consultations to authenticated;
grant update (starts_at, ends_at, status)
  on public.consultations to authenticated;

create policy "Students can view their own consultations"
on public.consultations
for select
to authenticated
using ((select auth.uid()) = student_id);

create policy "Students can book their own consultations"
on public.consultations
for insert
to authenticated
with check ((select auth.uid()) = student_id);

create policy "Students can update their own consultations"
on public.consultations
for update
to authenticated
using ((select auth.uid()) = student_id)
with check ((select auth.uid()) = student_id);

create or replace function public.guard_consultation_update()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    if new.starts_at <= clock_timestamp() then
      raise exception 'A consultation must start in the future.'
        using errcode = '23514';
    end if;

    return new;
  end if;

  if old.student_id is distinct from new.student_id then
    raise exception 'A consultation cannot be reassigned to another student.'
      using errcode = '23514';
  end if;

  if old.status = 'cancelled'
    and (
      new.status is distinct from old.status
      or new.starts_at is distinct from old.starts_at
      or new.ends_at is distinct from old.ends_at
    ) then
    raise exception 'A cancelled consultation cannot be changed.'
      using errcode = '23514';
  end if;

  if (
    new.starts_at is distinct from old.starts_at
    or new.ends_at is distinct from old.ends_at
  ) and new.starts_at <= clock_timestamp() then
    raise exception 'A consultation must start in the future.'
      using errcode = '23514';
  end if;

  return new;
end;
$$;

create trigger guard_consultation_changes
  before insert or update on public.consultations
  for each row
  execute function public.guard_consultation_update();

create or replace function public.set_consultation_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = clock_timestamp();
  return new;
end;
$$;

create trigger set_consultation_updated_at
  before update on public.consultations
  for each row
  execute function public.set_consultation_updated_at();
