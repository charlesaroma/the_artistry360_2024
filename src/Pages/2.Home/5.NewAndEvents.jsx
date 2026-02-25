import React, { useState } from "react";
import { eventsData as events } from "./newsAndEventsdata.js";
import backgroundImage from "../../assets/Images/background.jpg"; // Keep the background image

const NewAndEvents = () => {
  const [showAll, setShowAll] = useState(false);
  const displayedEvents = showAll ? events : events.slice(0, 3);

  return (
    <div
      className="w-full h-full bg-cover bg-center bg-no-repeat relative"
      style={{ backgroundImage: `url(${backgroundImage})` }}
    >
      {/* Overlay to darken the background image for better text readability */}
      <div className="w-full h-full bg-black/50 pt-16">
        {/* News & Events */}
        <div className="w-full h-full flex flex-col justify-center">
          {/* Heading, Paragraph & images */}
          <div className="flex flex-col gap-5 justify-center items-center">
            {/* text heading */}
            <div className="flex flex-col gap-2 text-center">
              {/* sub text */}
              <h2 className="text-[#f67d12] lg:text-3xl font-bold">
                NEWS AND EVENTS
              </h2>
              {/* main text */}
              <h1 className="text-[#F2F2F2] text-3xl lg:text-5xl font-bold">
                What Is New!?
              </h1>
            </div>

            {/* paragraph */}
            <p className="text-[#F2F2F2] text-justify px-[5%]">
              The Artistry360 is thrilled to share the latest news and exciting
              events happening at our premier acting academy. Over the past few
              months, we have been busy expanding our world-class training
              programs, hosting renowned acting masters, and giving back to our
              community. Our mission to transform aspiring talents into
              consummate professionals continues with renewed energy and
              dedication. Read on to discover our latest news, upcoming
              workshops, and ongoing opportunities to get involved.
            </p>
          </div>

          {/* Events Section */}
          <div className="w-full px-[5%] mt-14">
            {/* Section title */}
            <h2 className="text-3xl font-bold mb-8 text-center uppercase text-[#f67d12]">
              On Going & Out Going Events
            </h2>
            <div className="flex flex-wrap justify-center -mx-4">
              {displayedEvents.map((event) => (
                // Event card container
                <div
                  key={event.id}
                  className="w-full md:w-1/2 lg:w-1/3 px-4 mb-8"
                >
                  <div className="bg-black/10 backdrop-filter backdrop-blur-md rounded-xl overflow-hidden shadow-md h-full flex flex-col transform transition-transform duration-300 ">
                    {/* Event image */}
                    <img
                      src={event.image}
                      alt={event.title}
                      className="w-full h-48 object-cover"
                    />
                    {/* Event content */}
                    <div className="p-6 grow text-[#F2F2F2]">
                      <h3 className="text-xl font-bold mb-2">{event.title}</h3>
                      <p className="text-gray-300 mb-4">{event.date}</p>
                      <p>{event.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Toggle Button */}
            {events.length > 3 && (
              <div className="mt-4 mb-2 flex justify-center">
                <button
                  onClick={() => setShowAll(!showAll)}
                  className="px-8 py-3 border-2 border-[#f67d12] text-[#f67d12] cursor-pointer font-semibold rounded hover:bg-[#f67d12] hover:text-white transition-colors duration-300"
                >
                  {showAll ? "Show Less" : "Show More"}
                </button>
              </div>
            )}

            {/* Ongoing opportunities */}
            <div className="mt-8 text-center">
              <h3 className="text-xl font-bold mb-4 text-[#F2F2F2]">
                Ongoing Opportunities
              </h3>
              <ul className="list-disc pl-6 text-[#F2F2F2]">
                <li>Registration for new acting intake</li>
                <li>Actors profiling at The Artistry360</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewAndEvents;
