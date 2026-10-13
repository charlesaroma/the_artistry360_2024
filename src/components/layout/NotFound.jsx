/* Not Found */
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <section className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-surface-primary px-4 text-center">
      <p className="text-sm font-bold uppercase tracking-[0.3em] text-brand">404</p>
      <h1 className="text-title text-text-primary">This scene isn&apos;t in the script</h1>
      <p className="max-w-md text-text-secondary">
        The page you are looking for has moved or never existed.
      </p>
      <Link
        to="/"
        className="btn btn-primary"
      >
        Back to home
      </Link>
    </section>
  );
}
