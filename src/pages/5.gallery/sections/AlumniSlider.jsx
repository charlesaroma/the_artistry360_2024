import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { useGallery } from "@/hooks/useSiteData";
import Icon from "@/components/ui/Icon";
import { ChevronLeft, ChevronRight } from "lucide-react";

// ─── Glassmorphic Arrow Components ───
const NextArrow = ({ onClick }) => (
  <button
    onClick={onClick}
    className="absolute right-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 flex items-center justify-center bg-surface-primary/60 backdrop-blur-sm hover:bg-brand border border-white/10 hover:border-brand text-text-primary hover:text-surface-primary rounded-full transition-all duration-200 cursor-pointer shadow-lg"
    aria-label="Next slide"
  >
    <Icon icon={ChevronRight} className="w-6 h-6" />
  </button>
);

const PrevArrow = ({ onClick }) => (
  <button
    onClick={onClick}
    className="absolute left-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 flex items-center justify-center bg-surface-primary/60 backdrop-blur-sm hover:bg-brand border border-white/10 hover:border-brand text-text-primary hover:text-surface-primary rounded-full transition-all duration-200 cursor-pointer shadow-lg"
    aria-label="Previous slide"
  >
    <Icon icon={ChevronLeft} className="w-6 h-6" />
  </button>
);

const AlumniSlider = () => {
  const { data: galleryData } = useGallery();
  const sliderSettings = {
    dots: false,
    infinite: true,
    speed: 500,
    slidesToShow: 6,
    slidesToScroll: 2,
    autoplay: true,
    autoplaySpeed: 4000,
    nextArrow: <NextArrow />,
    prevArrow: <PrevArrow />,
    responsive: [
      { breakpoint: 1536, settings: { slidesToShow: 5 } },
      { breakpoint: 1280, settings: { slidesToShow: 4 } },
      { breakpoint: 1024, settings: { slidesToShow: 3 } },
      { breakpoint: 768, settings: { slidesToShow: 2 } },
    ],
  };

  return (
    <div className="w-full flex justify-center items-center py-6 bg-surface-primary">
      {/* ─── Slider Container ─── */}
      <div className="w-[95%] max-w-[1600px]">
        <Slider {...sliderSettings}>
          {(galleryData?.alumniImages ?? []).map((item) => (
            <div
              key={item.id}
              className="outline-none h-[280px] md:h-[400px] lg:h-[480px] px-1.5"
            >
              <div className="w-full h-full overflow-hidden rounded-xl border border-border-default group cursor-pointer relative shadow-lg">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover brightness-[0.85] group-hover:brightness-100 group-hover:scale-105 transition-all duration-700"
                />
                {/* ─── Bottom Caption ─── */}
                <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-surface-primary/80 to-transparent p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-400">
                  <span className="text-text-primary text-xs font-bold tracking-widest uppercase">
                    {item.name}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </Slider>
      </div>
    </div>
  );
};

export default AlumniSlider;
