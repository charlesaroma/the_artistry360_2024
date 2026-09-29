/* Live Classes */
import PageHeader from "@/StudioDashboard/components/PageHeader";
import LivePanel from "./sections/LivePanel";

export default function StudioLiveClasses() {
  return (
    <div className="mx-auto w-full max-w-7xl">
      <PageHeader
        eyebrow="Website"
        title="Live Classes"
        description="The academy timetable, shown on theartistry360.com/classes. Classes are broadcast from OBS with the stream key here."
      />
      <LivePanel />
    </div>
  );
}
