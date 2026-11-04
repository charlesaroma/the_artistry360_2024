/* Team */
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Check, Copy, Mail, UserPlus, Users } from "lucide-react";

import Select from "@/components/dashboard/Select";
import Button from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Field from "@/components/ui/Field";
import Modal from "@/components/ui/Modal";
import { ROLES, roleLabel } from "@/StudioDashboard/lib/roles";
import { useAuth } from "@/store/context/AuthContext";
import { settingsQueries, useInviteMember, useRemoveInvite, useSendLink, useUpdateMember } from "@/store/tanstackStore/queries/admin";
import { formatDateTime, timeAgo } from "@/utils/format";
import SettingSection from "./SettingSection";

const STATUS = {
  active: { label: "Active", cls: "bg-success/10 text-success" },
  invited: { label: "Invited", cls: "bg-info/10 text-info" },
  suspended: { label: "Suspended", cls: "bg-danger/10 text-danger" },
};

/** The set-password link, shown once: emailed when the server could, and here to copy or send another way. */
function LinkPanel({ issued, onClose }) {
  const [copied, setCopied] = useState(false);
  const { member, link, emailed } = issued;
  const fresh = member.status === "invited";
  const copy = async () => {
    await navigator.clipboard?.writeText(link).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  const text = fresh
    ? `Hello ${member.name.split(" ")[0]}, you've been added to The Artistry360 Studio as ${roleLabel(member.role)}. Open this link to set your password (it works once, for 7 days): ${link}`
    : `Hello ${member.name.split(" ")[0]}, here's a link to set a new password for The Artistry360 Studio (it works once, for 7 days): ${link}`;
  return (
    <Modal isOpen onClose={onClose} title={fresh ? `${member.name} is invited` : `New password link for ${member.name}`} size="sm">
      <div className="flex flex-col gap-4">
        <p className="text-sm text-text-secondary">
          {emailed ? <>We emailed this link to <strong className="text-text-primary">{member.email}</strong>. You can also send it yourself.</> : <>The Studio couldn't email it, so send it to <strong className="text-text-primary">{member.email}</strong> yourself.</>}{" "}
          It works once, for 7 days, and this is the only time it's shown.
        </p>
        <p className="break-all rounded-xl border border-border-subtle bg-surface-primary px-3 py-2 font-mono text-xs text-text-primary">{link}</p>
        <div className="grid gap-2 sm:grid-cols-2">
          <Button variant="ghost" onClick={copy} className="btn-sm">{copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />} {copied ? "Copied" : "Copy link"}</Button>
          <a href={`mailto:${member.email}?subject=${encodeURIComponent("Your Artistry360 Studio access")}&body=${encodeURIComponent(text)}`} className="btn btn-ghost btn-sm"><Mail className="h-4 w-4" aria-hidden="true" /> Email</a>
        </div>
      </div>
    </Modal>
  );
}

function AddMember({ onClose, onAdded }) {
  const invite = useInviteMember();
  const [form, setForm] = useState({ name: "", email: "", role: "content-manager" });
  const fields = invite.error?.details?.fieldErrors ?? {};
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const submit = async (e) => {
    e.preventDefault();
    try {
      onAdded(await invite.mutateAsync({ name: form.name.trim(), email: form.email.trim(), role: form.role }));
    } catch {
      // Shown in the form.
    }
  };
  return (
    <Modal isOpen onClose={onClose} title="Add a team member" size="sm" dismissable={!invite.isPending}>
      <form onSubmit={submit} noValidate className="flex flex-col gap-5">
        <Field label="Name" autoComplete="off" input={{ value: form.name, onChange: set("name"), autoFocus: true }} error={fields.name?.[0]} />
        <Field label="Email" type="email" autoComplete="off" input={{ value: form.email, onChange: set("email") }} error={fields.email?.[0]} hint="They'll sign in with this address." />
        <Field label="Role" options={ROLES.map((r) => ({ value: r.value, label: `${r.label}: ${r.hint}` }))} input={{ value: form.role, onChange: set("role") }} />
        {invite.error && !invite.error.details?.fieldErrors && <p role="alert" className="text-sm font-semibold text-danger">{invite.error.message}</p>}
        <p className="text-xs text-text-muted">They get a link to set their own password. Nobody else ever sees it.</p>
        <Button type="submit" loading={invite.isPending} disabled={!form.name.trim() || !form.email.trim()} className="w-full">Add and get their link</Button>
      </form>
    </Modal>
  );
}

/** Suspending signs them out at once; their history keeps their name. */
function SuspendDialog({ member, onClose }) {
  const update = useUpdateMember();
  return (
    <Modal isOpen onClose={onClose} title={`Suspend ${member.name}?`} size="sm" dismissable={!update.isPending}>
      <p className="mb-6 text-sm text-text-secondary">They're signed out of the Studio straight away and can't sign in until you restore them. Nothing they did is lost.</p>
      <div className="flex flex-col gap-3">
        <Button variant="danger" loading={update.isPending} onClick={() => update.mutate({ id: member.id, status: "suspended" }, { onSuccess: onClose })} className="w-full">Suspend</Button>
        <Button variant="ghost" onClick={onClose} disabled={update.isPending} className="w-full">Cancel</Button>
      </div>
    </Modal>
  );
}

/**
 * Settings › Team, for a Super Admin: who can use the Studio and as what.
 * Nobody changes their own role or access here, and the Studio always keeps
 * one active Super Admin (the server refuses otherwise).
 */
export default function TeamSection() {
  const { admin } = useAuth();
  const { data: team = [], isLoading } = useQuery(settingsQueries.team());
  const update = useUpdateMember();
  const sendLink = useSendLink();
  const remove = useRemoveInvite();
  const [adding, setAdding] = useState(false);
  const [issued, setIssued] = useState(null);
  const [suspending, setSuspending] = useState(null);
  const [removing, setRemoving] = useState(null);

  return (
    <SettingSection icon={Users} title="Team">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-text-muted">Everyone who can sign in to the Studio. Only a Super Admin sees this.</p>
        <Button onClick={() => setAdding(true)} className="btn-sm"><UserPlus className="h-4 w-4" aria-hidden="true" /> Add member</Button>
      </div>

      {isLoading ? (
        <p className="text-sm text-text-muted">Loading…</p>
      ) : (
        <ul className="-my-2 divide-y divide-border-subtle">
          {team.map((m) => {
            const me = m.id === admin.id;
            return (
              <li key={m.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4">
                <div className="min-w-48 flex-1">
                  <p className="text-sm font-semibold text-text-primary">
                    {m.name}
                    {me && <span className="ml-2 text-xs font-normal text-text-muted">(you)</span>}
                  </p>
                  <p className="break-all text-xs text-text-muted">{m.email}</p>
                  <p className="mt-1 text-xs text-text-muted">
                    {m.status === "invited"
                      ? m.linkExpiresAt ? `Link works until ${formatDateTime(m.linkExpiresAt)}` : "Their link has run out: send a new one"
                      : m.lastSignInAt ? `Last signed in ${timeAgo(m.lastSignInAt).toLowerCase()}` : "Hasn't signed in yet"}
                  </p>
                </div>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${STATUS[m.status].cls}`}>{STATUS[m.status].label}</span>
                <div className="w-48">
                  {me || m.status === "suspended" ? (
                    <p className="text-sm text-text-secondary">{roleLabel(m.role)}</p>
                  ) : (
                    <Select
                      aria-label={`${m.name}'s role`}
                      value={m.role}
                      disabled={update.isPending}
                      onChange={(e) => update.mutate({ id: m.id, role: e.target.value })}
                    >
                      {ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                    </Select>
                  )}
                </div>
                {!me && (
                  <div className="flex flex-wrap gap-2">
                    {m.status !== "suspended" && (
                      <Button variant="ghost" className="btn-sm" loading={sendLink.isPending && sendLink.variables === m.id} onClick={() => sendLink.mutate(m.id, { onSuccess: setIssued })}>
                        {m.status === "invited" ? "New link" : "Password link"}
                      </Button>
                    )}
                    {m.status === "active" && <Button variant="ghost" className="btn-sm" onClick={() => setSuspending(m)}>Suspend</Button>}
                    {m.status === "suspended" && (
                      <Button variant="ghost" className="btn-sm" loading={update.isPending && update.variables?.id === m.id} onClick={() => update.mutate({ id: m.id, status: "active" })}>Restore</Button>
                    )}
                    {m.status === "invited" && <Button variant="ghost" className="btn-sm" onClick={() => setRemoving(m)}>Remove</Button>}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {adding && <AddMember onClose={() => setAdding(false)} onAdded={(result) => { setAdding(false); setIssued(result); }} />}
      {issued && <LinkPanel issued={issued} onClose={() => setIssued(null)} />}
      {suspending && <SuspendDialog member={suspending} onClose={() => setSuspending(null)} />}
      <ConfirmDialog
        isOpen={Boolean(removing)}
        onClose={() => setRemoving(null)}
        onConfirm={() => remove.mutate(removing.id, { onSuccess: () => setRemoving(null) })}
        title="Remove invite"
        itemName={removing ? `${removing.name}'s invite` : ""}
        itemDetail="their link stops working"
        confirmLabel="Remove invite"
        loading={remove.isPending}
      />
    </SettingSection>
  );
}
