/* Alumni Slider */
import { useGallery } from "@/store/tanstackStore/queries/site";
import Carousel from "@/components/ui/Carousel";

const AlumniSlider = () => {
  const { data: galleryData } = useGallery();

  return (
    <div className="w-full flex justify-center items-center py-6 bg-surface-primary">
      {/* Slider Container */}
      <div className="shell">
        <Carousel
          label="The Artistry360 alumni"
          items={galleryData?.alumniImages ?? []}
          autoplay={4000}
          arrows
          slideClassName="basis-1/2 lg:basis-1/3 xl:basis-1/4 2xl:basis-1/5"
          renderItem={(item) => (
            <div className="h-[280px] px-1.5 md:h-[400px] lg:h-[480px]">
              <div className="group relative h-full w-full overflow-hidden rounded-xl border border-border-default shadow-lg">
                <img
                  src={item.image}
                  alt={item.name}
                  loading="lazy"
                  className="h-full w-full object-cover brightness-[0.85] transition-all duration-700 group-hover:scale-105 group-hover:brightness-100"
                />
                {/* Bottom Caption */}
                <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-surface-primary/80 to-transparent p-4 opacity-0 transition-opacity duration-400 group-hover:opacity-100">
                  <span className="text-xs font-bold uppercase tracking-widest text-text-primary">{item.name}</span>
                </div>
              </div>
            </div>
          )}
        />
      </div>
    </div>
  );
};

export default AlumniSlider;
