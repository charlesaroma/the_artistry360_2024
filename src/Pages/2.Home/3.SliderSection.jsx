import { NavLink } from "react-router-dom";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

// Importing Images
import image1 from "../../assets/Images/img1.jpg";
import image2 from "../../assets/Images/img2.jpg";
import image3 from "../../assets/Images/img3.jpg";
import image4 from "../../assets/Images/img4.jpg";
import image5 from "../../assets/Images/img5.jpg";
import image6 from "../../assets/Images/img6.jpg";
import image7 from "../../assets/Images/img7.jpg";
import image8 from "../../assets/Images/img8.jpg";
import image9 from "../../assets/Images/img9.jpg";

const SliderSection = () => {
  const settings = {
    dots: false,
    infinite: true,
    speed: 500,
    slidesToShow: 3,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 2000,
    cssEase: "linear",
    arrows: false,
    responsive: [
      {
        breakpoint: 1200,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 1,
        },
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 1,
        },
      },
    ],
  };

  const images = [
    { id: 1, title: "Amos", imageUrl: image1 },
    { id: 2, title: "Clare", imageUrl: image2 },
    { id: 3, title: "Aroma", imageUrl: image3 },
    { id: 4, title: "Nana", imageUrl: image4 },
    { id: 5, title: "Arsen", imageUrl: image5 },
    { id: 6, title: "Shebetty", imageUrl: image6 },
    { id: 7, title: "Shalom", imageUrl: image7 },
    { id: 8, title: "Isaac", imageUrl: image8 },
    { id: 9, title: "Sumayiyah", imageUrl: image9 },
  ];

  return (
    <div
      id="slider-section"
      className="w-full flex flex-col bg-surface-primary py-24 px-4 sm:px-8 lg:px-16 overflow-hidden"
    >
      {/* ─── Main Content Wrapper ─── */}
      <div className="w-full max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-16">
        {/* ─── Text & Call to Action ─── */}
        <div className="w-full lg:w-[40%] flex flex-col justify-center gap-6">
          <div className="flex items-center gap-3 mb-2">
            <span className="w-8 h-px bg-brand"></span>
            <span className="text-brand font-bold uppercase tracking-widest text-xs">
              Our Talent
            </span>
          </div>

          <h2 className="text-text-primary text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
            Transforming Aspiring Actors into{" "}
            <span className="text-transparent bg-clip-text bg-linear-to-r from-brand to-brand-light">
              Professionals.
            </span>
          </h2>

          <p className="text-text-secondary text-base leading-relaxed mb-4">
            Meet the faces redefining the screens. Our intensive training
            programs and industry connections provide the ultimate launchpad for
            extraordinary talent.
          </p>

          <NavLink
            to="/contact"
            className="w-fit px-8 py-3 bg-surface-card border border-border-default text-text-primary font-bold text-sm uppercase tracking-widest rounded-xl hover:border-brand/50 hover:bg-brand/10 hover:text-brand-light transition-all duration-300 shadow-lg cursor-pointer"
          >
            Join the Roster
          </NavLink>
        </div>

        {/* ─── Image Slider ─── */}
        <div className="w-full lg:w-[60%] relative">
          {/* Subtle background glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] bg-brand/10 rounded-full blur-[100px] z-0 pointer-events-none"></div>

          <Slider {...settings} className="w-full z-10">
            {images.map((image) => (
              <div key={image.id} className="outline-none p-3 group">
                <div className="relative overflow-hidden rounded-2xl shadow-xl aspect-3/4">
                  <img
                    src={image.imageUrl}
                    alt={image.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  {/* Talent Name Overlay */}
                  <div className="absolute inset-x-0 bottom-0 p-4 bg-linear-to-t from-black/90 via-black/50 to-transparent translate-y-2 group-hover:translate-y-0 transition-transform duration-300 flex flex-col justify-end">
                    <span className="text-text-primary font-bold text-lg tracking-wide">
                      {image.title}
                    </span>
                    <span className="text-brand text-xs uppercase tracking-widest font-bold">
                      Actor
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </Slider>
        </div>
      </div>
    </div>
  );
};

export default SliderSection;
