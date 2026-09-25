import ClassesHero from "@/pages/3.classes/sections/ClassesHero";
import Curriculum from "@/pages/3.classes/sections/Curriculum";
import ActingPotential from "@/pages/3.classes/sections/ActingPotential";
import ClassYearPhotos from "@/pages/3.classes/sections/ClassYearPhotos";

const Classes = () => {
  return (
    <div className="w-full bg-surface-card flex flex-col">
      <ClassesHero />
      <Curriculum />
      <ActingPotential />
      <ClassYearPhotos />
    </div>
  );
};

export default Classes;
