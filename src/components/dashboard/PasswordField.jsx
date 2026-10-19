/* Password Field */
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

import Field from "@/components/ui/Field";
import { cn } from "@/utils/cn";

/** A labelled password box with a show / hide eye, so a typo is seen, not guessed at. */
export default function PasswordField({ label, value, onChange, autoComplete = "current-password", error, hint, autoFocus }) {
  const [shown, setShown] = useState(false);
  return (
    <Field label={label} error={error} hint={hint}>
      {(id) => (
        <div className="relative">
          <input
            id={id}
            type={shown ? "text" : "password"}
            value={value}
            autoComplete={autoComplete}
            autoFocus={autoFocus}
            aria-invalid={Boolean(error) || undefined}
            onChange={(e) => onChange(e.target.value)}
            className={cn("input rounded-xl pr-12", error && "border-danger")}
          />
          <button
            type="button"
            onClick={() => setShown((s) => !s)}
            aria-label={shown ? "Hide password" : "Show password"}
            aria-pressed={shown}
            className="absolute right-1 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-lg text-text-muted hover:text-text-primary"
          >
            {shown ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
          </button>
        </div>
      )}
    </Field>
  );
}
