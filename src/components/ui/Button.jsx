/* Button */
import { LoaderCircle } from "lucide-react";

import { cn } from "@/utils/cn";

const VARIANTS = {
  primary: "btn-primary",
  ghost: "btn-ghost",
  danger: "btn-danger",
};

export default function Button({ variant = "primary", loading = false, className, children, disabled, ...rest }) {
  return (
    <button
      type="button"
      // Loading also disables, so a form can't be sent twice.
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn("btn", VARIANTS[variant], className)}
      {...rest}
    >
      {loading && <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
