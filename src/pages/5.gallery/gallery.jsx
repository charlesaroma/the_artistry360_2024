/* Gallery Page */
import AlumniSlider from "@/pages/5.gallery/sections/AlumniSlider";
import TalentGrid from "@/pages/5.gallery/sections/TalentGrid";
import GalleryComingSoon from "@/pages/5.gallery/sections/GalleryComingSoon";
import { useGallery } from "@/store/tanstackStore/queries/site";

const Gallery = () => {
  const { data: galleryData } = useGallery();
  // No visible photos at all: one "coming soon" panel instead of two empty sections.
  const empty = Boolean(galleryData) && !galleryData.alumniImages?.length && !galleryData.talentImages?.length;

  return (
    <div className="w-full min-h-screen bg-surface-primary flex flex-col page-top pb-0 relative overflow-hidden">
      {/* Ambient Glow Effects */}
      <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-brand/5 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-1/3 right-0 w-[400px] h-[400px] bg-brand/3 rounded-full blur-[100px] pointer-events-none"></div>

      {empty ? (
        <>
          <div className="shell mb-8 relative z-10">
            <p className="text-brand text-xs font-bold tracking-widest uppercase mb-3">Gallery</p>
            <h1 className="text-title text-text-primary">
              Our{" "}
              <span className="text-transparent bg-clip-text bg-linear-to-r from-brand to-brand-light">Gallery</span>
            </h1>
          </div>
          <GalleryComingSoon />
        </>
      ) : (
      <>
      {/* Alumni Section Header */}
      <div className="shell mb-8 relative z-10">
        <div className="flex items-center gap-3 mb-3">
          <p className="text-brand text-xs font-bold tracking-widest uppercase">
            Meet Our Alumni
          </p>
        </div>
        <h2 className="text-title text-text-primary">
          Alumni
        </h2>
        <p className="text-text-secondary text-sm mt-2 max-w-lg">
          Graduates who have gone on to shape the Ugandan entertainment
          industry.
        </p>
      </div>

      {/* Alumni Slider */}
      <div className="relative z-10">
        <AlumniSlider />
      </div>

      {/* Talent Gallery Section Header */}
      <div className="shell mt-28 mb-8 relative z-10">
        <div className="flex items-center gap-3 mb-3">
          <p className="text-brand text-xs font-bold tracking-widest uppercase">
            The Agency
          </p>
        </div>
        <h2 className="text-title text-text-primary">
          Talent{" "}
          <span className="text-transparent bg-clip-text bg-linear-to-r from-brand to-brand-light">
            Gallery
          </span>
        </h2>
        <p className="text-text-secondary text-sm mt-2 max-w-lg">
          Browse our curated photo collection from sets, events, and studio
          sessions.
        </p>
      </div>

      {/* Talent Grid with Filters and Lightbox */}
      <div className="relative z-10">
        <TalentGrid />
      </div>
      </>
      )}
    </div>
  );
};

export default Gallery;
