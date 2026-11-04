/* Email Notifications */
import { useQuery } from "@tanstack/react-query";
import { Bell } from "lucide-react";

import { settingsQueries, useSetNotifications } from "@/store/tanstackStore/queries/admin";
import SettingSection from "./SettingSection";

/** Which Studio emails you get. Each switch saves on its own; only the choices your role can act on are offered. */
export default function NotificationsSection() {
  const { data, isLoading } = useQuery(settingsQueries.notifications());
  const save = useSetNotifications();
  // While a change is saving, show where it's going.
  const events = save.isPending
    ? data?.events.map((e) => ({ ...e, on: save.variables.includes(e.key) }))
    : data?.events;

  const toggle = (key) => {
    const on = events.filter((e) => e.on).map((e) => e.key);
    save.mutate(on.includes(key) ? on.filter((k) => k !== key) : [...on, key]);
  };

  return (
    <SettingSection icon={Bell} title="Email notifications">
      {isLoading || !events ? (
        <p className="text-sm text-text-muted">Loading…</p>
      ) : (
        <div className="flex flex-col gap-4">
          {!data.mailConfigured && (
            <p className="rounded-xl border border-warning/30 bg-warning/10 px-4 py-3 text-xs text-text-secondary">
              The Studio's mailbox isn't set up yet, so no emails go out. Your choices are saved and start working once it is.
            </p>
          )}
          <p className="text-xs text-text-muted">Email me when:</p>
          {events.map((e) => (
            // relative: the hidden checkbox is positioned; without it, it lands against the page and the window scrolls past the Studio.
            <label key={e.key} className="group relative flex cursor-pointer items-center justify-between gap-4">
              <span className="text-sm text-text-secondary transition-colors group-hover:text-text-primary">{e.label}</span>
              <input type="checkbox" role="switch" className="peer sr-only" checked={e.on} onChange={() => toggle(e.key)} disabled={save.isPending} />
              <span
                aria-hidden="true"
                className={`relative h-6 w-11 shrink-0 rounded-full transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-brand ${e.on ? "bg-brand" : "bg-border-subtle"}`}
              >
                <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${e.on ? "translate-x-5.5" : "translate-x-0.5"}`} />
              </span>
            </label>
          ))}
        </div>
      )}
    </SettingSection>
  );
}
