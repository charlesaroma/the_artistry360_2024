/* Auth Card */
import Logo from "@/assets/images/Logo.png";
import { cn } from "@/utils/cn";

export default function AuthCard({ title, subtitle, wide = false, footer, children }) {
  return (
    <section className="flex min-h-dvh w-full flex-col items-center justify-center bg-surface-primary px-4 py-28">
      <div className={cn("w-full rounded-sm border border-border-subtle bg-surface-elevated p-8 shadow-2xl md:p-12", wide ? "max-w-xl" : "max-w-md")}>
        {/* Header */}
        <div className="mb-10 flex flex-col items-center text-center">
          <img src={Logo} alt="The Artistry360" className="mb-6 h-12 w-auto" />
          <h1 className="text-3xl font-bold tracking-wide text-text-primary">{title}</h1>
          {subtitle && <p className="mt-2 text-sm text-text-secondary">{subtitle}</p>}
        </div>

        {children}

        {footer && (
          <div className="mt-8 border-t border-border-subtle pt-8 text-center text-sm text-text-secondary">
            {footer}
          </div>
        )}
      </div>
    </section>
  );
}
