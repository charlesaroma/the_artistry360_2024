/* Live Classes */
import PageHeader from "@/StudioDashboard/components/PageHeader";
import LivePanel from "./sections/LivePanel";

export default function StreamingLiveClasses() {
  return (
    <div className="mx-auto w-full max-w-7xl">
      <PageHeader
        eyebrow="Streaming"
        title="Live Classes"
        description="The class timetable. Classes stream from OBS; members get reminders, chat and attendance on the streaming site."
      />
      <LivePanel />
    </div>
  );
}
