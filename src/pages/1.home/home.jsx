/* Home Page */
import Hero from "@/pages/1.home/sections/Hero";
import SliderSection from "@/pages/1.home/sections/SliderSection";
import Welcome from "@/pages/1.home/sections/Welcome";
import News from "@/pages/1.home/sections/NewsAndEvents";

const Home = () => {
  return (
    <div className="relative w-full h-full overflow-x-hidden">
      {/* Page Sections */}
      <div className="w-full h-full flex flex-col space-y-0">
        <Hero />
        <SliderSection />
        <Welcome />
        <News />
      </div>
    </div>
  );
};

export default Home;
