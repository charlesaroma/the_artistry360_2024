/* Home Page */
import Hero from "@/pages/1.home/sections/Hero";
import SliderSection from "@/pages/1.home/sections/SliderSection";
import Welcome from "@/pages/1.home/sections/Welcome";
import SectionBoundary from "@/components/layout/SectionBoundary";
import News from "@/pages/1.home/sections/NewsAndEvents";

const Home = () => {
  return (
    <div className="relative w-full h-full overflow-x-hidden">
      {/* Page Sections */}
      <div className="w-full h-full flex flex-col space-y-0">
        <Hero />
        <SliderSection />
        <Welcome />
        {/* If the news strip cannot load, only it is replaced; the rest of the home page stays. */}
        <SectionBoundary label="News & Events"><News /></SectionBoundary>
      </div>
    </div>
  );
};

export default Home;
