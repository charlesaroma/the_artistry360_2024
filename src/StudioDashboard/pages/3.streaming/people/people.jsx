/* Streaming People */
// The saved cast & crew list: everyone the Studio credits on its films, added once and then picked in each
// title's Cast and Crew. Removing someone here only takes them off the list; titles keep their credits.
import { useMemo, useState } from "react";
import { ListPlus, Pencil, Plus, Search, Trash2, UserRound } from "lucide-react";

import PageHeader from "@/components/dashboard/PageHeader";
import Button from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Modal from "@/components/ui/Modal";
import PageLoader from "@/components/ui/PageLoader";
import { peopleResource, streamingPeople, titlesResource, useCollection } from "@/store/tanstackStore/queries/admin";
import { cn } from "@/utils/cn";
import AddManyPeople from "./sections/AddManyPeople";
import PersonForm from "./sections/PersonForm";
import { KINDS } from "./sections/personKinds";

const TABS = [
  { id: "all", label: "Everyone" },
  { id: "cast", label: "Cast" },
  { id: "crew", label: "Crew" },
];
const kindLabel = Object.fromEntries(KINDS.map((k) => [k.value, k.value === "both" ? "Cast & crew" : k.value === "cast" ? "Cast" : "Crew"]));
const iconButton = "grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-xl text-text-muted transition-colors";

export default function StreamingPeople() {
  const people = useCollection(peopleResource);
  const titles = useCollection(titlesResource);
  const [tab, setTab] = useState("all");
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState(null); // null, "new" or a person
  const [many, setMany] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [error, setError] = useState("");

  // How many titles credit each name (any letter case), from the library the Studio already has.
  const credits = useMemo(() => {
    const count = new Map();
    for (const t of titles.items) {
      const names = new Set([...(t.cast ?? []), ...(t.crew ?? [])].map((c) => c.name?.trim().toLowerCase()).filter(Boolean));
      names.forEach((n) => count.set(n, (count.get(n) ?? 0) + 1));
    }
    return count;
  }, [titles.items]);

  const shown = people.items.filter((p) => {
    if (tab !== "all" && p.kind !== tab && p.kind !== "both") return false;
    const term = q.trim().toLowerCase();
    return !term || [p.name, ...p.roles].some((v) => v.toLowerCase().includes(term));
  });

  const save = async (data) => {
    setError("");
    try {
      if (editing === "new") await people.create(data);
      else await people.update(editing.id, data);
      setEditing(null);
    } catch (err) {
      setError(err.message || "That didn't save. Try again.");
    }
  };

  if (!streamingPeople) {
    return (
      <div className="mx-auto w-full max-w-5xl">
        <PageHeader title="Cast & Crew" description="The saved cast & crew list arrives with the next server update. Until then, a title's Cast and Crew suggest names already used on other titles." />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl">
      <PageHeader title="Cast & Crew" description="Everyone you credit on your films, saved once. In a title's Cast and Crew, pick them from this list instead of typing them again.">
        <Button variant="ghost" onClick={() => setMany(true)}>
          <ListPlus className="h-4 w-4" aria-hidden="true" /> Add many
        </Button>
        <Button onClick={() => { setError(""); setEditing("new"); }}>
          <Plus className="h-4 w-4" aria-hidden="true" /> Add person
        </Button>
      </PageHeader>

      {/* Filters: cast or crew, and a search by name or role. */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div role="tablist" aria-label="Show" className="flex gap-2">
          {TABS.map((t) => (
            <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className={cn("min-h-10 cursor-pointer rounded-full px-4 text-sm font-bold", tab === t.id ? "bg-brand text-white" : "bg-surface-card text-text-secondary hover:text-text-primary")}>
              {t.label}
            </button>
          ))}
        </div>
        <label className="relative sm:w-72">
          <span className="sr-only">Search by name or role</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" aria-hidden="true" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or role" className="input min-h-11 pl-10" />
        </label>
      </div>

      {people.isLoading ? (
        <PageLoader className="min-h-60" />
      ) : shown.length === 0 ? (
        <p className="rounded-2xl border border-border-subtle bg-surface-card p-8 text-center text-sm text-text-muted">
          {people.items.length ? "Nobody matches." : "Nobody yet. Add your regular crew and cast, and they're one tap away on every title."}
        </p>
      ) : (
        <ul className="divide-y divide-border-subtle overflow-hidden rounded-2xl border border-border-subtle bg-surface-card/60">
          {shown.map((p) => {
            const n = credits.get(p.name.toLowerCase()) ?? 0;
            return (
              <li key={p.id} className="flex items-center gap-3 px-4 py-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-border-subtle bg-surface-primary">
                  <UserRound className="h-4 w-4 text-text-muted" aria-hidden="true" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm font-semibold text-text-primary">{p.name}</span>
                  <span className="truncate text-xs text-text-muted">
                    {kindLabel[p.kind]}
                    {p.roles.length > 0 && ` · ${p.roles.join(", ")}`}
                  </span>
                </span>
                <span className="hidden shrink-0 text-xs tabular-nums text-text-secondary sm:block">{n ? `${n} title${n === 1 ? "" : "s"}` : "No titles yet"}</span>
                <button type="button" onClick={() => { setError(""); setEditing(p); }} aria-label={`Edit ${p.name}`} className={cn(iconButton, "hover:bg-brand/10 hover:text-brand")}>
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                </button>
                <button type="button" onClick={() => setDeleting(p)} aria-label={`Remove ${p.name}`} className={cn(iconButton, "hover:bg-danger/10 hover:text-danger")}>
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <p className="mt-4 text-center text-sm text-text-muted">Showing {shown.length} of {people.items.length}</p>

      <Modal isOpen={Boolean(editing)} onClose={() => setEditing(null)} title={editing === "new" ? "Add a person" : `Edit ${editing?.name ?? ""}`} dismissable={!people.isSaving}>
        {editing && <PersonForm key={editing === "new" ? "new" : editing.id} person={editing === "new" ? null : editing} onSubmit={save} saving={people.isSaving} error={error} />}
      </Modal>
      <AddManyPeople isOpen={many} onClose={() => setMany(false)} />
      <ConfirmDialog
        isOpen={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Remove from the list?"
        itemName={deleting?.name}
        itemDetail="Titles that credit them keep their credits"
        confirmLabel="Remove"
        loading={people.isRemoving}
        onConfirm={async () => {
          await people.remove(deleting.id);
          setDeleting(null);
        }}
      />
    </div>
  );
}
