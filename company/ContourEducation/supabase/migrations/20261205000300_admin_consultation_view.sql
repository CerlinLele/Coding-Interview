create policy "Admins can view all consultations"
on public.consultations
for select
to authenticated
using (
  exists (
    select 1
    from public.profiles as profile
    where profile.id = (select auth.uid())
      and profile.role = 'admin'
  )
);

create view public.consultation_admin_rows
with (security_barrier = true)
as
select
  consultation.id,
  auth_user.email as student_email,
  consultation.first_name,
  consultation.last_name,
  consultation.reason,
  consultation.starts_at,
  consultation.ends_at,
  consultation.status
from public.consultations as consultation
join auth.users as auth_user
  on auth_user.id = consultation.student_id
where exists (
  select 1
  from public.profiles as profile
  where profile.id = (select auth.uid())
    and profile.role = 'admin'
);

revoke all on public.consultation_admin_rows from public, anon, authenticated;
grant select on public.consultation_admin_rows to authenticated;

comment on view public.consultation_admin_rows is
  'Admin-only consultation data. The role predicate is required because the view owner can read auth.users and bypass base-table RLS.';
