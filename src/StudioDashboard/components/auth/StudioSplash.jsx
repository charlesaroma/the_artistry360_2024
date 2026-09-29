/* Studio Splash */
import BrandMark from "@/components/ui/brand/BrandMark";
import { cn } from "@/utils/cn";

/**
 * The full-screen hold at the Studio door: the orbit turns while a session is
 * checked ("spin"), and turns once as a welcome after sign-in ("turn").
 */
export default function StudioSplash({ motion = "spin", message = "Opening the Studio" }) {
  const waiting = motion === "spin";
  return (
    <div role="status" aria-live="polite" className={cn("flex h-dvh flex-col items-center justify-center gap-6 bg-surface-primary", waiting && "brand-loader")}>
      <BrandMark motion={motion} className="h-20 w-20" />
      <div className="text-center">
        <p className="text-caption font-bold uppercase tracking-[0.3em] text-brand">Studio</p>
        <p className="mt-2 text-small text-text-secondary">{message}</p>
      </div>
    </div>
  );
}
