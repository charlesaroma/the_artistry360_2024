import React from "react";
import ClassesHero from "./2.ClassesHero.jsx";
import Curriculum from "./3.Curriculum.jsx";
import ActingPotential from "./4.ActingPotential.jsx";
import ClassYearPhotos from "./5.ClassYearPhotos.jsx";

const Classes = () => {
  return (
    <div className="w-full bg-[#1a1a1a] flex flex-col">
      <ClassesHero />
      <Curriculum />
      <ActingPotential />
      <ClassYearPhotos />
    </div>
  );
};

export default Classes;
