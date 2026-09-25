/* Page Loader */
// Holds the page height while data or a lazy chunk loads, so the footer
// does not jump up and back down.
export default function PageLoader({ className = "min-h-dvh" }) {
  return (
    <div role="status" aria-label="Loading" className={`flex items-center justify-center bg-surface-primary ${className}`}>
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand border-t-transparent" />
    </div>
  );
}
