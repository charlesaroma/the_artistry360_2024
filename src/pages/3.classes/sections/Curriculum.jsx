import { useClasses } from "@/store/tanstackStore/queries/site";
import CenterImage from "@/assets/images/img2.jpg";
import { Hourglass, Lightbulb, Star } from "lucide-react";
import Icon from "@/components/ui/Icon";

// The data names each icon; components never go through the query cache.
const ICONS = { star: Star, lightbulb: Lightbulb, hourglass: Hourglass };

const Curriculum = () => {
  const { data: classesData } = useClasses();
  if (!classesData) return null;
  return (
    <div className="w-full bg-surface-secondary flex flex-col lg:flex-row min-h-screen">
      {/* ─── Left Text Block ─── */}
      <div className="w-full lg:w-[30%] pl-shell pr-[clamp(1rem,4vw,3.5rem)] py-[clamp(2.5rem,6vw,4rem)] flex flex-col justify-center border-b lg:border-b-0 lg:border-r border-border-default">
        <h2 className="text-title text-brand mb-6 uppercase">
          Classes
        </h2>
        <div className="flex items-center gap-3 mb-5 border-b border-border-default pb-5">
          <p className="text-text-secondary text-xs font-bold uppercase tracking-widest">
            What We Offer
          </p>
        </div>
        <p className="text-text-secondary text-sm md:text-base leading-relaxed">
          Whether you are an aspiring or advanced acting career seeker, we offer
          different classes and levels, from beginner to seasoned professionals.
        </p>
      </div>

      {/* ─── Center Hero Image ─── */}
      <div className="w-full lg:w-[30%] min-h-[400px] lg:min-h-full relative overflow-hidden group">
        <img
          src={CenterImage}
          alt="Acting class students"
          className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-linear-to-t from-surface-primary/95 via-transparent to-surface-primary/30"></div>
      </div>

      {/* ─── Right Feature List ─── */}
      <div className="w-full lg:w-[40%] bg-surface-primary p-10 md:p-14 lg:p-16 flex flex-col justify-center gap-10 border-t lg:border-t-0 lg:border-l border-border-default">
        {classesData.curriculum.map((item, index) => (
          <div key={item.id} id={item.id} className="flex flex-col relative group scroll-mt-28">
            {/* Connecting Timeline Line */}
            {index !== classesData.curriculum.length - 1 && (
              <div className="absolute left-8 top-16 w-px h-[calc(100%+2.5rem)] bg-border-default group-hover:bg-brand/30 transition-colors duration-500"></div>
            )}

            {/* Icon + Title */}
            <div className="flex items-center gap-5 mb-3">
              <div className="w-16 h-16 rounded-full bg-surface-card border border-border-subtle flex items-center justify-center shrink-0 shadow-lg group-hover:border-brand group-hover:bg-brand/5 transition-all duration-300 z-10">
                <Icon icon={ICONS[item.icon]} className="w-7 h-7 text-brand" />
              </div>
              <h3 className="text-subheading text-text-primary text-lg uppercase tracking-wider group-hover:text-brand transition-colors duration-300">
                {item.title}
              </h3>
            </div>

            {/* Description */}
            <p className="text-text-secondary text-sm leading-relaxed ml-[5.25rem]">
              {item.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Curriculum;
