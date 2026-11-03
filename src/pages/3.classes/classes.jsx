/* Classes Page */
import ClassesHero from "@/pages/3.classes/sections/ClassesHero";
import Curriculum from "@/pages/3.classes/sections/Curriculum";
import ActingPotential from "@/pages/3.classes/sections/ActingPotential";
import ClassYearPhotos from "@/pages/3.classes/sections/ClassYearPhotos";
// Live classes are a later phase: uncomment this and <LiveTimetable /> below to bring the timetable back.
// import LiveTimetable from "@/pages/3.classes/sections/LiveTimetable";

const Classes = () => {
  return (
    <div className="w-full bg-surface-card flex flex-col">
      {/* The pitch, the course, then proof: what students achieve and past classes. */}
      <ClassesHero />
      <Curriculum />
      {/* <LiveTimetable /> */}
      <ActingPotential />
      <ClassYearPhotos />
    </div>
  );
};

export default Classes;
