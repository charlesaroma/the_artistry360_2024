/* Unlock Row */
// A ticket type that needs an access code (winners, club members). Shown locked
// with its price; the buyer types the code they were given and the tier opens.
// The server answers the same way for every failure, so codes cannot be guessed.
import { useState } from "react";
import { Lock } from "lucide-react";

import Button from "@/components/ui/Button";
import { useUnlockTicketType } from "@/store/tanstackStore/queries/site";
import { formatUGX } from "@/utils/formatCurrency";
import { priceLabel } from "@/utils/tickets";

export default function UnlockRow({ eventId, type, onUnlocked, initialCode = "", initialError = "" }) {
  const [code, setCode] = useState(initialCode);
  const [error, setError] = useState(initialError);
  const unlock = useUnlockTicketType();

  const apply = async () => {
    const value = code.trim();
    if (!value || unlock.isPending) return;
    setError("");
    try {
      const { remaining } = await unlock.mutateAsync({ eventId, typeId: type.id, code: value });
      onUnlocked({ code: value, remaining });
    } catch (e) {
      setError(e?.message || "We could not check that code. Check your connection and try again.");
    }
  };

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.02] p-4">
      <div className="flex items-start gap-3">
        <Lock className="mt-1 h-4 w-4 shrink-0 text-text-muted" aria-hidden="true" />
        <div className="min-w-0">
          <p className="text-body font-semibold text-text-primary">{type.name}</p>
          {type.perk && <p className="text-small text-text-secondary">{type.perk}</p>}
          <p className="font-mono text-small text-text-secondary">{priceLabel(type.priceUGX, formatUGX)}</p>
          <p className="text-caption font-bold uppercase tracking-widest text-text-muted">Needs an access code</p>
        </div>
      </div>
      <div className="flex gap-2">
        <label className="sr-only" htmlFor={`code-${type.id}`}>Access code for {type.name}</label>
        <input
          id={`code-${type.id}`}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          // Enter checks the code; it must not submit the whole checkout form.
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); apply(); } }}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder="Enter your code"
          aria-invalid={Boolean(error) || undefined}
          className="input min-w-0 flex-1 font-mono uppercase"
        />
        <Button variant="ghost" onClick={apply} loading={unlock.isPending} disabled={!code.trim()}>Unlock</Button>
      </div>
      {error && <p role="alert" className="text-caption font-semibold text-danger">{error}</p>}
    </div>
  );
}
