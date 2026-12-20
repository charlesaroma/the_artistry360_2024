/* Profile Detail */
import { useState } from "react";
import { useParams, Navigate, NavLink, useNavigate } from "react-router-dom";
import { useProfile } from "@/store/tanstackStore/queries/site";
import PageLoader from "@/components/ui/PageLoader";
import Icon from "@/components/ui/Icon";
import { ArrowLeft, Check, Plus, Send, Sparkles } from "lucide-react";
import { shortlist, useShortlist } from "@/store/context/shortlist";
import Monologues from "./sections/Monologues";
import ShortlistBar from "./sections/ShortlistBar";
import PhotoStrip from "./sections/PhotoStrip";
import ShareButton from "@/components/ui/ShareButton";
import GalleryLightbox from "@/pages/5.gallery/sections/GalleryLightbox";
import { availabilityOf } from "@/utils/talent";
import { profileSeo } from "@/seo/seo";
import { useSeo } from "@/seo/useSeo";

const ProfileDetail = () => {
  const { id } = useParams();

  const { data: profile, isLoading } = useProfile(id);
  useSeo(profile && profileSeo(profile));
  const picked = useShortlist().includes(profile?.talentId);
  const navigate = useNavigate();
  // Index of the photo open full screen (the strip's photos, then the header photo), or null.
  const [viewing, setViewing] = useState(null);
  if (isLoading) return <PageLoader />;

  // If ID is invalid, fallback to the profiles list
  if (!profile) {
    return <Navigate to="/profile" replace />;
  }

  // The strip: the profile photo, then each extra pose. The lightbox also offers the header photo at the end.
  const strip = [profile.profileImg, ...(profile.photos ?? [])].filter(Boolean);
  const viewable = [...strip, profile.headerImage].filter((src, i, all) => src && all.indexOf(src) === i)
    .map((image, i) => ({ id: `${profile.id}-${i}`, image, title: `${profile.talentId} · photo ${i + 1}`, category: profile.talentId }));

  return (
    <div className="w-full min-h-screen bg-surface-primary relative flex flex-col page-top section-b z-0 overflow-hidden">
      {/* Dynamic Blurred Background */}
      <div className="absolute inset-0 w-full h-[800px] z-[-1] overflow-hidden pointer-events-none">
        <img
          src={profile.headerImage}
          alt="Actor Background"
          className="w-full h-full object-cover opacity-15 blur-2xl transform scale-110"
        />
        <div className="absolute inset-0 bg-linear-to-b from-surface-primary/50 via-surface-secondary/90 to-surface-primary"></div>
      </div>

      {/* Top Hero Section */}
      {/* min-h, not h: the info panel grows with its content instead of spilling out */}
      <div className="shell flex flex-col lg:flex-row gap-8 mb-24 lg:min-h-[600px] items-stretch z-10">
        {/* Left Side: the profile photo and their extra poses (a scrolling strip), or, with no extra photos,
            the profile photo twice (colour, then black and white) as before. */}
        <PhotoStrip profile={profile} photos={strip} onOpen={(src) => setViewing(Math.max(0, viewable.findIndex((v) => v.image === src)))} />

        {/* Center: Large Profile Image */}
        <div className="w-full lg:w-[45%] flex-1 relative min-h-[420px] overflow-hidden rounded-2xl shadow-2xl group border border-border-default">
          <img
            src={profile.headerImage}
            alt={`Talent ${profile.talentId}`}
            className="absolute inset-0 w-full h-full object-cover transform transition-transform duration-[2s] group-hover:scale-105"
          />
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-surface-primary/80 via-surface-primary/30 to-transparent"></div>
        </div>

        {/* Right Side: Info Panel (Glassmorphic) */}
        <div className="w-full lg:w-[30%] flex flex-col justify-center gap-6 bg-surface-card/60 backdrop-blur-xl border border-border-default rounded-2xl p-6 sm:p-8 shadow-2xl">
          {/* Back Link */}
          <NavLink
            to="/profile"
            className="-ml-1 flex min-h-11 items-center gap-2 px-1 text-text-muted hover:text-brand text-xs font-bold uppercase tracking-widest transition-colors w-fit cursor-pointer"
            style={{ textDecoration: "none" }}
          >
            <Icon icon={ArrowLeft} className="w-4 h-4" />
            <span>Back to Roster</span>
          </NavLink>

          {/* Talent ID (Identity Protected) */}
          <div className="flex flex-col items-start gap-3">
            <span className="text-text-muted text-xs font-bold uppercase tracking-widest">
              Talent Reference
            </span>
            <span className="px-4 py-1.5 bg-brand/15 border border-brand/40 rounded-full text-brand text-lg font-bold tracking-widest uppercase font-mono">
              {profile.talentId}
            </span>
            <p className="text-text-muted text-xs leading-relaxed tracking-widest uppercase">
              Identity protected · {availabilityOf(profile.availability).label}
            </p>
          </div>

          {/* Short Bio */}
          <p className="line-clamp-4 border-t border-border-default pt-6 text-text-secondary text-sm leading-relaxed font-medium">
            {profile.shortBio}
          </p>

          {/* Roles, skills and the facts a producer asks first */}
          <div className="flex flex-col gap-3">
            <h4 className="text-text-primary text-xs font-bold tracking-widest uppercase">Disciplines</h4>
            <p className="text-sm font-semibold text-text-primary">{[profile.primaryRole, ...profile.otherRoles].join(" · ")}</p>
            {profile.skills.length > 0 && (
              <ul className="flex flex-wrap gap-2" aria-label="Skills">
                {profile.skills.map((skill) => (
                  <li key={skill} className="flex items-center gap-1.5 rounded-full border border-border-default bg-surface-primary/60 px-3 py-1 text-xs font-semibold text-text-secondary">
                    <Icon icon={Sparkles} className="h-3 w-3 text-brand" />
                    {skill}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <dl className="grid grid-cols-2 gap-4 border-t border-border-default pt-6 text-sm">
            {[
              ["Experience", profile.experience],
              ["Based in", profile.base],
              ["Languages", profile.languages.join(", ")],
              ["Availability", availabilityOf(profile.availability).label],
            ].map(([term, value]) => value && (
              <div key={term}>
                <dt className="text-xs font-bold uppercase tracking-widest text-text-muted">{term}</dt>
                <dd className="mt-1 font-semibold text-text-primary">{value}</dd>
              </div>
            ))}
          </dl>

          {/* Book: add to the shortlist and go to the request form */}
          <div className="mt-2 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => {
                shortlist.add(profile.talentId);
                navigate("/profile/book");
              }}
              className="flex min-h-12 w-full items-center justify-center gap-2 bg-brand hover:bg-brand-light text-surface-primary px-6 rounded-full font-bold text-xs tracking-widest uppercase transition-all duration-300 cursor-pointer shadow-[0_4px_20px_color-mix(in_oklab,var(--color-brand)_30%,transparent)] hover:shadow-[0_8px_30px_color-mix(in_oklab,var(--color-brand)_40%,transparent)]"
            >
              <Icon icon={Send} className="w-4 h-4" />
              <span>Book This Talent</span>
            </button>
            <button
              type="button"
              onClick={() => shortlist.toggle(profile.talentId)}
              aria-pressed={picked}
              className="btn btn-ghost w-full"
            >
              <Icon icon={picked ? Check : Plus} className="h-4 w-4" />
              <span>{picked ? "On your shortlist" : "Add to shortlist"}</span>
            </button>
            {/* Share: the clean profile address; the link preview shows the photo and talent ID, never the name. */}
            <ShareButton
              title={`Talent ${profile.talentId}`}
              text={`${profile.talentId} · ${[profile.primaryRole, ...profile.otherRoles].join(" · ")} on The Artistry360`}
              path={`/profile/${profile.id}`}
              label="Share profile"
              className="w-full"
            />
          </div>
        </div>
      </div>

      <ShortlistBar />

      <Monologues talentId={profile.talentId} />

      {/* Featured Works Header */}
      {profile.projects && profile.projects.length > 0 && (
        <div className="shell flex flex-col items-center justify-center text-center mb-20 z-10">
          <div className="flex items-center gap-3 mb-3">
            <p className="text-brand text-xs font-bold uppercase tracking-widest">
              Curated Portfolio
            </p>
          </div>
          <h3 className="text-title text-text-primary">
            Featured{" "}
            <span className="text-transparent bg-clip-text bg-linear-to-r from-brand to-brand-light">
              Works
            </span>
          </h3>
        </div>
      )}

      {/* Projects Timeline */}
      <div className="flex flex-col gap-24 lg:gap-32 shell z-10">
        {profile.projects &&
          profile.projects.map((project, index) => {
            const isEven = index % 2 === 0;

            return (
              <div
                key={project.id}
                className={`flex flex-col ${isEven ? "lg:flex-row" : "lg:flex-row-reverse"} items-center relative group gap-0`}
              >
                {/* Project Image Panel */}
                <div className="w-full lg:w-[65%] overflow-hidden rounded-2xl shadow-2xl z-0 border border-border-default relative">
                  <img
                    src={project.image}
                    alt={project.title}
                    className="w-full h-[350px] md:h-[500px] object-cover group-hover:scale-105 transition-transform duration-[1.5s]"
                  />
                  <div className="absolute inset-0 bg-surface-primary/20 group-hover:bg-transparent transition-colors duration-700"></div>
                </div>

                {/* Offset Text Card (Glassmorphic) */}
                <div
                  className={`w-[95%] md:w-[75%] lg:w-[45%] z-10 -mt-20 lg:mt-0 ${isEven ? "lg:-ml-24" : "lg:-mr-24"}`}
                >
                  <div className="bg-surface-elevated/80 backdrop-blur-2xl border border-border-default p-8 md:p-12 rounded-2xl shadow-2xl hover:border-brand/40 hover:-translate-y-2 transition-all duration-500 relative overflow-hidden">
                    {/* Glowing Accent */}
                    <div
                      className={`absolute top-0 w-32 h-32 bg-brand rounded-full mix-blend-screen filter blur-[80px] opacity-10 ${isEven ? "-left-16" : "-right-16"}`}
                    ></div>

                    <div className="relative z-10">
                      <h3 className="text-heading text-text-primary mb-5 drop-shadow-md">
                        {project.title}
                      </h3>

                      <p className="text-text-secondary text-sm md:text-base leading-relaxed">
                        {project.description}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
      </div>
      {viewing !== null && viewable.length > 0 && (
        <GalleryLightbox images={viewable} index={Math.min(viewing, viewable.length - 1)} onIndex={setViewing} onClose={() => setViewing(null)} />
      )}
    </div>
  );
};

export default ProfileDetail;
