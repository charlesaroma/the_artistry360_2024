import React from "react";
import { NavLink } from "react-router-dom";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

// Importing Images (same pool as the home page slider)
import image1 from "../../assets/Images/img1.jpg";
import image2 from "../../assets/Images/img2.jpg";
import image3 from "../../assets/Images/img3.jpg";
import image4 from "../../assets/Images/img4.jpg";
import image5 from "../../assets/Images/img5.jpg";
import image6 from "../../assets/Images/img6.jpg";
import image7 from "../../assets/Images/img7.jpg";
import image8 from "../../assets/Images/img8.jpg";
import image9 from "../../assets/Images/img9.jpg";

const images = [
  { id: 1, title: "Actor 1", imageUrl: image1 },
  { id: 2, title: "Actor 2", imageUrl: image2 },
  { id: 3, title: "Actor 3", imageUrl: image3 },
  { id: 4, title: "Actor 4", imageUrl: image4 },
  { id: 5, title: "Actor 5", imageUrl: image5 },
  { id: 6, title: "Actor 6", imageUrl: image6 },
  { id: 7, title: "Actor 7", imageUrl: image7 },
  { id: 8, title: "Actor 8", imageUrl: image8 },
  { id: 9, title: "Actor 9", imageUrl: image9 },
];

const sliderSettings = {
  dots: false,
  infinite: true,
  speed: 500,
  slidesToShow: 4,
  slidesToScroll: 1,
  autoplay: true,
  autoplaySpeed: 2000,
  cssEase: "linear",
  arrows: false,
  responsive: [
    {
      breakpoint: 1200,
      settings: { slidesToShow: 3, slidesToScroll: 1 },
    },
    {
      breakpoint: 768,
      settings: { slidesToShow: 2, slidesToScroll: 1 },
    },
  ],
};

const ActingPotential = () => {
  return (
    <div className="w-full py-24 bg-surface-primary flex flex-col items-center justify-center text-center relative overflow-hidden">
      {/* ─── Background Accents ─── */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand/5 rounded-full blur-[120px] pointer-events-none"></div>

      {/* ─── Title ─── */}
      <div className="flex flex-col items-center gap-4 mb-16 relative z-10 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <div className="flex items-center gap-3">
          <span className="w-8 h-px bg-brand"></span>
          <p className="text-brand text-xs font-bold tracking-widest uppercase">
            Transform Your Talent
          </p>
          <span className="w-8 h-px bg-brand"></span>
        </div>
        <h2 className="text-text-primary text-4xl lg:text-5xl xl:text-6xl font-extrabold tracking-tight">
          Unleash Your{" "}
          <span className="text-transparent bg-clip-text bg-linear-to-r from-brand to-brand-light">
            Acting Potential
          </span>
        </h2>
      </div>

      {/* ─── Full-width Image Slider ─── */}
      <div className="w-full mb-16 relative z-10">
        <Slider {...sliderSettings}>
          {images.map((image) => (
            <div key={image.id} className="outline-none px-2">
              <img
                src={image.imageUrl}
                alt={image.title}
                className="rounded-2xl w-full h-[260px] md:h-[320px] object-cover"
              />
            </div>
          ))}
        </Slider>
      </div>

      {/* ─── Description Text ─── */}
      <div className="relative z-10 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto mb-12">
        <p className="text-text-secondary text-base lg:text-lg leading-relaxed">
          The Artistry360 Academy cultivates raw talent. This program features
          specialized acting methodology tracks dedicated to mastering specific
          techniques. Through an exciting curriculum mirroring the actual
          casting room timeline, aspiring actors can secure intensive, in-depth
          and transformative training ensuring professional and confident
          execution.
        </p>
      </div>

      {/* ─── Call to Action ─── */}
      <div className="relative z-10 flex items-center justify-center">
        <NavLink
          to="/contact"
          className="group relative px-8 py-4 bg-surface-card border border-border-default hover:border-brand/40 shadow-xl overflow-hidden rounded-xl transition-all duration-300"
        >
          <div className="absolute inset-0 bg-brand/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
          <span className="relative text-brand font-bold text-sm uppercase tracking-widest group-hover:text-brand-light transition-colors duration-300">
            Join Us Now
          </span>
        </NavLink>
      </div>
    </div>
  );
};

export default ActingPotential;
