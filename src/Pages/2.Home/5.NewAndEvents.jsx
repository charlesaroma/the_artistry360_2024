import React, { useState } from "react";
import { eventsData as events } from "./newsAndEventsdata.js";
import backgroundImage from "../../assets/Images/background.jpg"; // Keep the background image

const NewAndEvents = () => {
  {
    /* ─── State & Data ─── */
  }
  const [showAll, setShowAll] = useState(false);
  const displayedEvents = showAll ? events : events.slice(0, 3);

  return (
    <div
      id="news-section"
      className="w-full relative bg-cover bg-center bg-fixed bg-no-repeat"
      style={{ backgroundImage: `url(${backgroundImage})` }}
    >
      {/* ─── Premium Overlay ─── */}
      <div className="absolute inset-0 bg-surface-primary/80 backdrop-blur-sm z-0"></div>
      <div className="absolute inset-0 bg-linear-to-t from-surface-primary via-transparent to-surface-primary z-0"></div>

      {/* ─── Main Content Wrapper ─── */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="flex flex-col items-center gap-6 mb-16 text-center max-w-3xl mx-auto">
          {/* Header */}
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="flex items-center gap-3">
              <span className="w-8 h-px bg-brand"></span>
              <span className="text-brand font-bold uppercase tracking-widest text-xs">
                News & Events
              </span>
              <span className="w-8 h-px bg-brand"></span>
            </div>

            <h1 className="text-4xl lg:text-5xl text-text-primary font-extrabold tracking-tight">
              What Is New!?
            </h1>
          </div>

          {/* Description */}
          <p className="text-text-secondary text-base leading-relaxed">
            The Artistry360 is thrilled to share the latest news and exciting
            events happening at our premier acting academy. Over the past few
            months, we have been busy expanding our world-class training
            programs, hosting renowned acting masters, and giving back to our
            community. Our mission to transform aspiring talents into consummate
            professionals continues with renewed energy and dedication. Read on
            to discover our latest news, upcoming workshops, and ongoing
            opportunities to get involved.
          </p>
        </div>

        {/* ─── Events Grid ─── */}
        <div className="w-full">
          <h2 className="text-2xl font-bold mb-10 text-center uppercase tracking-widest text-text-primary">
            Ongoing & Upcoming
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {displayedEvents.map((event) => (
              <div
                key={event.id}
                className="group bg-surface-card border border-border-default rounded-2xl overflow-hidden shadow-xl hover:border-brand/50 transition-all duration-300 flex flex-col backdrop-blur-md cursor-pointer"
              >
                {/* Event Image */}
                <div className="w-full h-52 overflow-hidden relative">
                  <img
                    src={event.image}
                    alt={event.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-4 left-4">
                    <span className="px-3 py-1 bg-surface-primary/80 backdrop-blur-sm text-brand rounded-full text-[10px] font-bold uppercase tracking-widest border border-border-subtle">
                      Event
                    </span>
                  </div>
                </div>

                {/* Event Content */}
                <div className="p-6 flex flex-col grow">
                  <h3 className="text-text-primary text-xl font-bold mb-2 group-hover:text-brand transition-colors">
                    {event.title}
                  </h3>
                  <p className="text-brand/80 text-sm font-bold tracking-wider mb-4">
                    {event.date}
                  </p>
                  <p className="text-text-secondary text-sm leading-relaxed line-clamp-3">
                    {event.description}
                  </p>

                  <div className="mt-auto pt-6">
                    <span className="text-brand text-xs font-bold uppercase tracking-widest flex items-center gap-2 group-hover:gap-3 transition-all">
                      Read More <span className="text-lg">→</span>
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* ─── Toggle Button ─── */}
          {events.length > 3 && (
            <div className="mt-12 flex justify-center">
              <button
                onClick={() => setShowAll(!showAll)}
                className="px-8 py-3 bg-transparent border-2 border-brand text-brand font-bold text-sm uppercase tracking-widest rounded-xl hover:bg-brand hover:text-surface-primary hover:shadow-[0_0_20px_rgba(246,125,18,0.3)] transition-all duration-300 cursor-pointer"
              >
                {showAll ? "Show Less Categories" : "Explore More Events"}
              </button>
            </div>
          )}

          {/* ─── Ongoing Opportunities ─── */}
          <div className="mt-16 pt-10 border-t border-border-default max-w-2xl mx-auto text-center">
            <h3 className="text-text-primary text-lg font-bold mb-6 tracking-wide">
              Ongoing Opportunities
            </h3>
            <ul className="flex flex-col sm:flex-row items-center justify-center gap-6 text-text-secondary text-sm">
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-success"></span>
                Registration for new acting intake
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-brand"></span>
                Actors profiling at The Artistry360
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewAndEvents;
