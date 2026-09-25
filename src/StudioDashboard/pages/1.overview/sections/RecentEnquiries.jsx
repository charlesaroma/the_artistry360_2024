/* Recent Enquiries */
import Panel from "@/StudioDashboard/components/Panel";

export default function RecentEnquiries({ items }) {
  return (
    <Panel title="Recent enquiries" className="h-full">
      <div className="-mx-5 overflow-x-auto md:-mx-6">
        <table className="w-full min-w-120 text-left">
          <thead>
            <tr className="text-[11px] font-bold uppercase tracking-widest text-text-muted">
              <th className="px-5 pb-3 md:px-6">Name</th>
              <th className="px-3 pb-3">Interest</th>
              <th className="px-5 pb-3 text-right md:px-6">Received</th>
            </tr>
          </thead>
          <tbody>
            {items.map((q) => (
              <tr key={q.email} className="border-t border-border-default">
                <td className="px-5 py-3 md:px-6">
                  <p className="text-sm font-semibold text-text-primary">{q.name}</p>
                  <p className="text-xs text-text-muted">{q.email}</p>
                </td>
                <td className="px-3 py-3">
                  <span className="rounded-full border border-brand/20 bg-brand/10 px-2.5 py-1 text-xs font-bold text-brand">{q.interest}</span>
                </td>
                <td className="px-5 py-3 text-right text-xs text-text-muted md:px-6">{q.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}
