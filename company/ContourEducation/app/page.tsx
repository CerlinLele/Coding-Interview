import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-12 text-slate-950">
      <div className="mx-auto flex min-h-[calc(100vh-6rem)] max-w-5xl flex-col justify-between">
        <header className="flex items-center justify-between">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-600">
            Contour LMS
          </p>
          <Link
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 transition hover:border-slate-950 hover:text-slate-950"
            href="/sign-in"
          >
            Sign in
          </Link>
        </header>

        <section className="max-w-2xl py-16">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-blue-600">
            Consultation workspace
          </p>
          <h1 className="mt-5 text-5xl font-semibold tracking-tight text-slate-950">
            Manage your consultations in one place.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
            Book, reschedule, and keep track of your Contour Education consultations from a
            simple student workspace.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              className="rounded-lg bg-slate-950 px-5 py-3 font-medium text-white transition hover:bg-slate-700"
              href="/sign-up"
            >
              Create an account
            </Link>
            <Link
              className="rounded-lg border border-slate-300 bg-white px-5 py-3 font-medium text-slate-800 transition hover:border-slate-950"
              href="/sign-in"
            >
              Existing student
            </Link>
          </div>
        </section>

        <footer className="border-t border-slate-200 pt-5 text-sm text-slate-500">
          Secure access for students and Contour administrators.
        </footer>
      </div>
    </main>
  );
}
