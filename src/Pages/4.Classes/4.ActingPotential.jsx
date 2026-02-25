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
    <div className="w-full py-20 bg-linear-to-b from-black to-[#111111] flex flex-col items-center justify-center text-center">
      {/* Title */}
      <h2 className="text-[#f67d12] text-3xl md:text-4xl lg:text-5xl font-serif font-bold mb-12 px-[5%]">
        Unleash Your Acting Potential
      </h2>

      {/* Full-width Image Slider */}
      <div className="w-full mb-12">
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

      {/* Description Text */}
      <p className="text-[#F2F2F2] text-sm md:text-base max-w-4xl leading-relaxed mb-10 px-[5%]">
        The Artistry360 Academy cultivates raw talent. This program features
        specialized acting methodology tracks dedicated to mastering specific
        techniques. Through an exciting curriculum mirroring the actual casting
        room timeline, aspiring actors can secure intensive, in-depth and
        transformative training ensuring professional and confident execution.
      </p>

      {/* Call to Action */}
      <div className="flex items-center justify-center border-x-2 border-gray-600 px-6 py-2">
        <NavLink
          to="/contact"
          className="text-[#f67d12] font-bold text-sm uppercase tracking-widest hover:text-white transition-colors duration-300"
        >
          JOIN US NOW
        </NavLink>
      </div>
    </div>
  );
};

export default ActingPotential;
