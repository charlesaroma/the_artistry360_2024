/* Page Loader */
import BrandMark from "@/components/ui/brand/BrandMark";

// Holds the page height while data or a lazy chunk loads, so the footer
// does not jump up and back down. The orbit turns while the A holds still.
export default function PageLoader({ className = "min-h-dvh" }) {
  return (
    <div role="status" aria-label="Loading" className={`flex items-center justify-center bg-surface-primary ${className}`}>
      <BrandMark motion="spin" className="brand-loader h-12 w-12" />
    </div>
  );
}
