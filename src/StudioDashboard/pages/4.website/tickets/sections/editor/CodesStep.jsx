/* Ticket Editor › Access codes step */
// Only for options that some people may buy: every code in one list, across all options,
// so you can see who has a code at a glance. Give each school or group its own code,
// good for a number of tickets, and send it to them yourself: the website never lists them.
import { useState } from "react";
import { Check, Copy, Download, Link2, MessageSquareText, Plus, Trash2 } from "lucide-react";
import { useFormContext, useWatch } from "react-hook-form";

import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import { downloadCsv } from "@/utils/csv";
import { newAccessCode } from "@/utils/tickets";
import { allCodes, bulkCodes, codesCsvRows, codesToText, flattenCodes, inviteLink, inviteMessage, moveCode, newCodeId, optionsWithoutCodes, parseLines } from "../codesModel";

const optionName = (t, i) => (t?.name ?? "").trim() || `Option ${i + 1}`;

/** `event`: the saved ticket (its address is what the school link needs); null while the ticket is new. */
export default function CodesStep({ event = null }) {
  const { control, register, getValues, setValue, formState: { errors } } = useFormContext();
  const types = useWatch({ control, name: "types" }) ?? [];
  const restricted = types.map((t, i) => (t.restricted ? i : -1)).filter((i) => i >= 0);
  const flat = flattenCodes(types);
  const empty = optionsWithoutCodes(types);

  const [copied, setCopied] = useState("");
  const [one, setOne] = useState({ label: "", typeIndex: restricted[0] ?? 0, maxUses: 5 });
  const [bulk, setBulk] = useState({ text: "", typeIndex: restricted[0] ?? 0, maxUses: 5 });
  const [added, setAdded] = useState("");
  // The option a new code goes to must be one that needs codes.
  const target = (ti) => (restricted.includes(ti) ? ti : restricted[0] ?? 0);

  const setCodes = (ti, codes) => setValue(`types.${ti}.accessCodes`, codes, { shouldDirty: true });
  const append = (ti, codes) => setCodes(ti, [...(getValues(`types.${ti}.accessCodes`) ?? []), ...codes]);
  const remove = (ti, ci) => setCodes(ti, (getValues(`types.${ti}.accessCodes`) ?? []).filter((_, k) => k !== ci));

  const copy = async (text, key) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(""), 1600);
    } catch {
      // The codes are on screen: they can be selected by hand.
    }
  };

  const addOne = () => {
    if (!one.label.trim()) return;
    const ti = target(one.typeIndex);
    append(ti, [{ id: newCodeId(), label: one.label.trim(), code: newAccessCode(), maxUses: Math.max(1, Number(one.maxUses) || 1), used: 0 }]);
    setOne((o) => ({ ...o, label: "" }));
    setAdded("");
  };

  const addBulk = () => {
    const names = parseLines(bulk.text);
    if (!names.length) return;
    const ti = target(bulk.typeIndex);
    append(ti, bulkCodes(names, { maxUses: bulk.maxUses, taken: allCodes(getValues("types")) }));
    setBulk((b) => ({ ...b, text: "" }));
    setAdded(`${names.length} code${names.length === 1 ? "" : "s"} added to ${optionName(types[ti], ti)}.`);
  };

  const options = (current) => [...new Set([...restricted, current])].sort((a, b) => a - b).map((i) => ({ value: i, label: optionName(types[i], i) }));

  return (
    <div className="flex flex-col gap-6">
      <p className="text-small text-text-muted">
        People need a code to buy: <strong className="text-text-secondary">{restricted.map((i) => optionName(types[i], i)).join(", ")}</strong>. Give each school or group its own code and how many tickets it covers. Send the codes yourself: the website never lists them.
      </p>

      {empty.length > 0 && (
        <p role="status" className="rounded-xl border border-warning/30 bg-warning/10 p-3 text-xs font-semibold text-warning">
          No codes yet for {empty.join(", ")}: nobody can buy {empty.length === 1 ? "it" : "them"} until you add one.
        </p>
      )}

      {/* The list */}
      {flat.length > 0 && (
        <div className="flex flex-col gap-3">
          {flat.map((c) => {
            const e = errors.types?.[c.typeIndex]?.accessCodes?.[c.codeIndex];
            return (
              <div key={`${c.id}-${c.typeIndex}`} className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.02] p-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Field label="Given to" input={register(`types.${c.typeIndex}.accessCodes.${c.codeIndex}.label`)} error={e?.label?.message} placeholder="e.g. Namirembe High" />
                  <Field label="Code" className="[&_input]:font-mono [&_input]:uppercase" input={register(`types.${c.typeIndex}.accessCodes.${c.codeIndex}.code`)} error={e?.code?.message} />
                  <Field
                    label="Unlocks"
                    options={options(c.typeIndex)}
                    input={{ value: c.typeIndex, onChange: (ev) => setValue("types", moveCode(getValues("types"), c.typeIndex, c.codeIndex, Number(ev.target.value)), { shouldDirty: true }) }}
                  />
                  <Field label="Tickets" type="number" inputMode="numeric" input={register(`types.${c.typeIndex}.accessCodes.${c.codeIndex}.maxUses`)} error={e?.maxUses?.message} />
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs text-text-muted">{c.used ? `${c.used} of ${c.maxUses} used` : "Not used yet"}</span>
                  <span className="flex gap-1">
                    <button type="button" onClick={() => copy(String(getValues(`types.${c.typeIndex}.accessCodes.${c.codeIndex}.code`) ?? "").trim().toUpperCase(), c.id)} aria-label={`Copy the code for ${c.label || "this code"}`} className="grid h-11 w-11 cursor-pointer place-items-center rounded-lg text-text-muted hover:bg-white/5 hover:text-brand">
                      {copied === c.id ? <Check className="h-4 w-4 text-success" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
                    </button>
                    {(() => {
                      // The link and the message need the ticket and this option saved (they carry their ids).
                      const type = types[c.typeIndex];
                      const row = getValues(`types.${c.typeIndex}.accessCodes.${c.codeIndex}`) ?? {};
                      const link = inviteLink(event, type?.id, row.code);
                      const why = link ? undefined : "Save the ticket first: the link needs its address";
                      return (
                        <>
                          <button type="button" disabled={!link} title={why ?? "Copy the school's link: it opens with the code already entered"} aria-label={`Copy the link for ${c.label || "this code"}`} onClick={() => copy(link, `${c.id}-link`)} className="grid h-11 w-11 cursor-pointer place-items-center rounded-lg text-text-muted hover:bg-white/5 hover:text-text-primary disabled:cursor-not-allowed disabled:opacity-40">
                            {copied === `${c.id}-link` ? <Check className="h-4 w-4 text-success" aria-hidden="true" /> : <Link2 className="h-4 w-4" aria-hidden="true" />}
                          </button>
                          <button type="button" disabled={!link} title={why ?? "Copy a WhatsApp message with the link, the code and the price"} aria-label={`Copy the WhatsApp message for ${c.label || "this code"}`} onClick={() => copy(inviteMessage({ event, type, code: row, link }), `${c.id}-msg`)} className="grid h-11 w-11 cursor-pointer place-items-center rounded-lg text-text-muted hover:bg-white/5 hover:text-text-primary disabled:cursor-not-allowed disabled:opacity-40">
                            {copied === `${c.id}-msg` ? <Check className="h-4 w-4 text-success" aria-hidden="true" /> : <MessageSquareText className="h-4 w-4" aria-hidden="true" />}
                          </button>
                        </>
                      );
                    })()}
                    <button
                      type="button"
                      onClick={() => remove(c.typeIndex, c.codeIndex)}
                      disabled={c.used > 0}
                      title={c.used > 0 ? "Tickets were bought with this code: it cannot be removed" : undefined}
                      aria-label={`Remove the code for ${c.label || "this code"}`}
                      className="grid h-11 w-11 cursor-pointer place-items-center rounded-lg text-text-muted hover:bg-danger-muted hover:text-danger disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add one */}
      <div className="flex flex-col gap-3 rounded-2xl border border-dashed border-white/15 p-4">
        <h3 className="text-xs font-bold uppercase tracking-widest text-text-secondary">Add a code</h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:items-end">
          <Field label="Given to" input={{ value: one.label, onChange: (e) => setOne((o) => ({ ...o, label: e.target.value })), onKeyDown: (e) => { if (e.key === "Enter") { e.preventDefault(); addOne(); } } }} placeholder="e.g. Gayaza High" />
          <Field label="Unlocks" options={options(target(one.typeIndex))} input={{ value: target(one.typeIndex), onChange: (e) => setOne((o) => ({ ...o, typeIndex: Number(e.target.value) })) }} />
          <Field label="Tickets" type="number" inputMode="numeric" input={{ value: one.maxUses, onChange: (e) => setOne((o) => ({ ...o, maxUses: e.target.value })) }} />
          <Button variant="ghost" onClick={addOne} disabled={!one.label.trim()}><Plus className="h-4 w-4" aria-hidden="true" /> Add</Button>
        </div>
      </div>

      {/* Add many */}
      <details className="rounded-2xl border border-white/10 p-4" open={flat.length === 0}>
        <summary className="cursor-pointer text-xs font-bold uppercase tracking-widest text-text-secondary">Add many at once</summary>
        <div className="mt-4 flex flex-col gap-3">
          <Field label="Schools or groups, one per line" as="textarea" rows={5} input={{ value: bulk.text, onChange: (e) => setBulk((b) => ({ ...b, text: e.target.value })) }} placeholder={"Namirembe High\nGayaza High\nKings College Budo"} hint="A code is made for each line." />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1.5fr)_minmax(0,8rem)_auto] sm:items-end">
            <Field label="Unlocks" options={options(target(bulk.typeIndex))} input={{ value: target(bulk.typeIndex), onChange: (e) => setBulk((b) => ({ ...b, typeIndex: Number(e.target.value) })) }} />
            <Field label="Tickets each" type="number" inputMode="numeric" input={{ value: bulk.maxUses, onChange: (e) => setBulk((b) => ({ ...b, maxUses: e.target.value })) }} />
            <Button onClick={addBulk} disabled={!parseLines(bulk.text).length}><Plus className="h-4 w-4" aria-hidden="true" /> Create codes</Button>
          </div>
          {added && <p role="status" className="text-xs font-semibold text-success">{added}</p>}
        </div>
      </details>

      {/* Hand them out */}
      {flat.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
          <Button variant="ghost" onClick={() => copy(codesToText(getValues("types")), "all")}>
            {copied === "all" ? <Check className="h-4 w-4 text-success" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />} {copied === "all" ? "Copied" : "Copy all to send"}
          </Button>
          <Button variant="ghost" onClick={() => downloadCsv("access-codes.csv", ["Given to", "Code", "Unlocks", "Tickets allowed", "Used", "Link"], codesCsvRows(getValues("types"), event))}>
            <Download className="h-4 w-4" aria-hidden="true" /> Download CSV
          </Button>
        </div>
      )}
    </div>
  );
}
