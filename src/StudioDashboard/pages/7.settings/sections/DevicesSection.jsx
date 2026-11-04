/* Signed-in Devices */
import { useQuery } from "@tanstack/react-query";
import { MonitorSmartphone } from "lucide-react";

import Button from "@/components/ui/Button";
import { settingsQueries, useEndOtherSessions, useEndSession } from "@/store/tanstackStore/queries/admin";
import { timeAgo } from "@/utils/format";
import SettingSection from "./SettingSection";

/** Where you're signed in to the Studio. Anything you don't recognise: sign it out, then change your password. */
export default function DevicesSection() {
  const { data: sessions = [], isLoading } = useQuery(settingsQueries.sessions());
  const end = useEndSession();
  const endOthers = useEndOtherSessions();
  const others = sessions.filter((s) => !s.current).length;

  return (
    <SettingSection icon={MonitorSmartphone} title="Signed-in devices">
      {isLoading ? (
        <p className="text-sm text-text-muted">Loading…</p>
      ) : (
        <>
          <ul className="-my-2 divide-y divide-border-subtle">
            {sessions.map((s) => (
              <li key={s.id} className="flex min-h-14 flex-wrap items-center gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-text-primary">
                    {s.device}
                    {s.current && <span className="ml-2 rounded-full bg-brand/10 px-2 py-0.5 text-xs font-bold text-brand">This device</span>}
                  </p>
                  <p className="text-xs text-text-muted">Signed in {timeAgo(s.signedInAt).toLowerCase()} · last used {timeAgo(s.lastSeenAt).toLowerCase()}</p>
                </div>
                {!s.current && (
                  <Button variant="ghost" className="btn-sm" loading={end.isPending && end.variables === s.id} onClick={() => end.mutate(s.id)}>Sign out</Button>
                )}
              </li>
            ))}
          </ul>
          {others > 0 && (
            <div className="mt-4 flex justify-end">
              <Button variant="ghost" loading={endOthers.isPending} onClick={() => endOthers.mutate()}>Sign out everywhere else</Button>
            </div>
          )}
        </>
      )}
    </SettingSection>
  );
}
