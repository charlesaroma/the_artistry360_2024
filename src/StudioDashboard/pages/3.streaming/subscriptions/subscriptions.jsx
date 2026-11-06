/* Subscriptions */
import { useCallback, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";

import Button from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import PageHeader from "@/components/dashboard/PageHeader";
import Panel from "@/StudioDashboard/components/Panel";
import { billingPeriodsResource, planQueries, pricingV2, plansResource, useCollection } from "@/store/tanstackStore/queries/admin";
import { formatUGXCompact } from "@/utils/formatCurrency";
import BillingPeriodsPanel from "./sections/BillingPeriodsPanel";
import PpvDefaultsPanel from "./sections/PpvDefaultsPanel";
import PlanCard from "./sections/PlanCard";
import PlanForm from "./sections/PlanForm";
import SubscribersTable from "./sections/SubscribersTable";

// A plan's price spread over a month, from its billing period's length in days.
const MONTH_DAYS = 30;

/** Plans on sale, and who is paying for them (MOU 3D). Payments run through PesaPal. */
export default function StreamingSubscriptions() {
  const plans = useCollection(plansResource);
  const periods = useCollection(billingPeriodsResource);
  const { data: subscribers = [] } = useQuery(planQueries.subscribers());
  const [editing, setEditing] = useState(null); // null | "new" | plan
  const [deleting, setDeleting] = useState(null);

  const active = subscribers.filter((s) => s.status === "active");
  const activeOn = (id) => active.filter((s) => s.planId === id).length;
  // Monthly recurring revenue: each active subscriber's price per month. Subscribers on a deleted plan are skipped.
  const mrr = active.reduce((sum, s) => {
    const p = plans.items.find((x) => x.id === s.planId);
    const days = periods.items.find((x) => x.id === p?.interval)?.days;
    return p && days ? sum + (p.priceUGX * MONTH_DAYS) / days : sum;
  }, 0);
  const planName = useCallback((id) => plans.items.find((p) => p.id === id)?.name ?? id, [plans.items]);

  const stats = [
    { label: "Active subscribers", value: active.length },
    { label: "Monthly recurring", value: formatUGXCompact(mrr) },
    { label: "Past due", value: subscribers.filter((s) => s.status === "past_due").length },
    { label: "Plans on sale", value: plans.items.filter((p) => p.active).length },
  ];

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <PageHeader title="Subscriptions" description="Plans on the pricing page, and the members paying for them through PesaPal.">
        <Button onClick={() => setEditing("new")}><Plus className="h-4 w-4" aria-hidden="true" /> New plan</Button>
      </PageHeader>

      {/* Stats */}
      <div className="-mt-2 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-border-default bg-surface-card/60 p-5">
            <p className="text-xs font-bold uppercase tracking-widest text-text-muted">{s.label}</p>
            <p className="mt-3 text-2xl font-bold tabular-nums text-text-primary">{s.value}</p>
          </div>
        ))}
      </div>

      <Panel title="Plans">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {plans.items.map((p) => (
            <PlanCard key={p.id} plan={p} periods={periods.items} subscribers={activeOn(p.id)} onEdit={() => setEditing(p)} onDelete={() => setDeleting(p)} />
          ))}
        </div>
        <p className="mt-4 text-xs text-text-muted">
          Pay-per-view prices are set on each title and change with its premiere. In the mobile app, Apple and Google may require subscriptions through their own billing and take a commission (MOU 9.1).
        </p>
      </Panel>

      {/* Editable billing periods and pay-per-view defaults: on in demo mode, live once the API has them. */}
      {pricingV2 && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <BillingPeriodsPanel periods={periods} plans={plans.items} />
          <PpvDefaultsPanel />
        </div>
      )}

      <Panel title="Subscribers">
        <SubscribersTable subscribers={subscribers} planName={planName} />
      </Panel>

      {/* Plan Form: new or edit, decided by what `editing` holds. */}
      {editing && (
        <PlanForm
          plan={editing === "new" ? null : editing}
          periods={periods.items}
          onClose={() => setEditing(null)}
          onSave={(data) => (editing === "new" ? plans.create(data) : plans.update(editing.id, data))}
        />
      )}
      <ConfirmDialog
        isOpen={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={async () => { await plans.remove(deleting.id); setDeleting(null); }}
        loading={plans.isRemoving}
        itemName={deleting?.name}
        // Warn when members are still on the plan.
        itemDetail={deleting && activeOn(deleting.id) ? `${activeOn(deleting.id)} members are on it; turn it off sale instead` : ""}
      />
    </div>
  );
}
