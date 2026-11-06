/* Button */
import { Link } from "react-router-dom";
import { LoaderCircle } from "lucide-react";

import { cn } from "@/utils/cn";

const VARIANTS = {
  primary: "btn-primary",
  ghost: "btn-ghost",
  danger: "btn-danger",
};

/**
 * A button, or, with `to`, a link that looks like one (the keyboard and
 * screen readers still get a link, so "Open the check-in page" is a real
 * navigation, not a click handler). A disabled or loading link does not navigate.
 */
export default function Button({ variant = "primary", loading = false, className, children, disabled, to, ...rest }) {
  const classes = cn("btn", VARIANTS[variant], className);
  const inert = disabled || loading;
  const content = (
    <>
      {loading && <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </>
  );

  if (to) {
    return (
      <Link
        to={to}
        className={classes}
        aria-disabled={inert || undefined}
        tabIndex={inert ? -1 : undefined}
        onClick={(e) => inert && e.preventDefault()}
        {...rest}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      // Loading also disables, so a form can't be sent twice.
      disabled={inert}
      aria-busy={loading || undefined}
      className={classes}
      {...rest}
    >
      {content}
    </button>
  );
}
