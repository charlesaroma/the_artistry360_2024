/* Not Found */
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <section className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-surface-primary px-4 text-center">
      <p className="text-sm font-bold uppercase tracking-[0.3em] text-brand">404</p>
      <h1 className="text-3xl font-bold text-text-primary md:text-4xl">This scene isn&apos;t in the script</h1>
      <p className="max-w-md text-text-secondary">
        The page you are looking for has moved or never existed.
      </p>
      <Link
        to="/"
        className="min-h-11 rounded-sm bg-brand px-6 py-3 text-sm font-bold uppercase tracking-widest text-black transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        Back to home
      </Link>
    </section>
  );
}
