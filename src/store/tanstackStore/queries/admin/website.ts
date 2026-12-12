/* Studio Website Queries */
import { queryOptions, useMutation } from "@tanstack/react-query";

import * as gallery from "../../services/content/galleryApi";
import * as classYears from "../../services/content/classYearsApi";
import * as news from "../../services/content/newsApi";
import * as live from "../../services/academy/liveClassesApi";
import * as talent from "../../services/talent/talentApi";
import * as bookings from "../../services/talent/bookingsApi";
import * as monologues from "../../services/talent/monologuesApi";
import { listProfiles } from "../../services/talent/profilesApi";
import type { Article, Booking, ClassYear, GalleryItem, LiveClass, Monologue, Talent, TalentInput } from "../../services/types";
import type { NewRow } from "../../services/store/collectionStore";
import type { Id } from "../../services/api/types";
import { adminRoot, siteRoot } from "../keys";
import { academyQueries } from "../site/academy";
import { profileQueries } from "../site/talent";
import { contentQueries } from "../site/content";
import { collectionQueries, type CollectionResource } from "./collection";

const publicTalentKey = [...adminRoot, "public-talent"] as const;

export const talentQueries = collectionQueries<Talent>("talent", talent.listTalent, { label: "the talent roster" });
// A talent edit changes the public roster and profile pages too.
export const talentResource: CollectionResource<Talent, TalentInput, Partial<Talent>> = {
  noun: "Talent",
  queries: talentQueries,
  create: talent.createTalent,
  update: talent.updateTalent,
  remove: talent.deleteTalent,
  alsoInvalidates: [profileQueries.all(), publicTalentKey],
  handlesErrors: true,
};

/** Articles can be linked to a ticket (demo mode, or the API has `ticketEventId`). */
export { eventPaymentLink, eventTicketLink } from "../../services/api/config";

export const newsQueries = collectionQueries<Article>("news", news.listArticles, { label: "news" });
export const newsResource: CollectionResource<Article, NewRow<Article>, Partial<Article>> = {
  noun: "Article",
  queries: newsQueries,
  create: news.createArticle,
  update: news.updateArticle,
  remove: news.deleteArticle,
  // The home page's News & Events strip and detail pages show the published ones.
  alsoInvalidates: [contentQueries.events().queryKey, [...siteRoot, "events"]],
};

export const galleryQueries = collectionQueries<GalleryItem>("gallery", gallery.listGalleryItems, { label: "the gallery" });
export const galleryResource: CollectionResource<GalleryItem, NewRow<GalleryItem>, Partial<GalleryItem>> = {
  noun: "Photo",
  queries: galleryQueries,
  create: gallery.createGalleryItem,
  update: gallery.updateGalleryItem,
  remove: gallery.deleteGalleryItem,
  // /gallery shows the visible ones.
  alsoInvalidates: [contentQueries.gallery().queryKey],
};

/** Extra profile photos are on (Talent.photos); off against the live API until the server stores them. */
export { MAX_TALENT_PHOTOS, talentPhotos } from "../../services/api/config";

/**
 * Many gallery photos at once: one `POST gallery` each, in turn (no bulk endpoint needed). A failed photo
 * doesn't stop the rest; the answer lists which failed so the Studio can offer them again. One toast for all.
 */
export function useGalleryBulkUpload() {
  return useMutation({
    mutationFn: async ({ rows, onProgress }: { rows: NewRow<GalleryItem>[]; onProgress?: (done: number) => void }) => {
      const failed: number[] = [];
      for (const [i, row] of rows.entries()) {
        try {
          await gallery.createGalleryItem(row);
        } catch {
          failed.push(i);
        }
        onProgress?.(i + 1);
      }
      return { added: rows.length - failed.length, failed };
    },
    meta: {
      invalidates: [galleryQueries.all(), contentQueries.gallery().queryKey],
      handlesErrors: true,
      success: (data) => {
        const { added } = data as { added: number };
        return added ? `${added} photo${added === 1 ? "" : "s"} added` : undefined;
      },
    },
  });
}

export const classYearQueries = collectionQueries<ClassYear>("class-years", classYears.listClassYears, { label: "class photos" });
export const classYearsResource: CollectionResource<ClassYear, NewRow<ClassYear>, Partial<ClassYear>> = {
  noun: "Class photo",
  queries: classYearQueries,
  create: classYears.createClassYear,
  update: classYears.updateClassYear,
  remove: classYears.deleteClassYear,
  // /classes shows the visible ones.
  alsoInvalidates: [contentQueries.classes().queryKey],
};

export const liveClassQueries = {
  ...collectionQueries<LiveClass>("live-classes", live.listLiveClasses, { label: "live classes" }),
  /** OBS server and stream key: shown once, never cached. */
  ingest: (id: Id) =>
    queryOptions({
      queryKey: [...adminRoot, "ingest", id] as const,
      queryFn: ({ signal }) => live.getIngest(id, { signal }),
      staleTime: 0,
      gcTime: 0,
      // "Not set up yet" (503) won't change by asking again.
      retry: false,
    }),
};
export const liveClassesResource: CollectionResource<LiveClass, Partial<NewRow<LiveClass>>, Partial<LiveClass>> = {
  noun: "Live class",
  queries: liveClassQueries,
  create: live.createLiveClass,
  update: live.updateLiveClass,
  remove: live.deleteLiveClass,
  // The public /classes timetable reads the same classes.
  alsoInvalidates: [academyQueries.all()],
};

// Talent booking requests from the public shortlist form.
export const bookingQueries = collectionQueries<Booking>("bookings", bookings.listBookings, { label: "booking requests" });
export const bookingsResource: CollectionResource<Booking, never, Partial<Booking>> = {
  noun: "Booking request",
  queries: bookingQueries,
  update: bookings.updateBooking,
  remove: bookings.deleteBooking,
};

/** A staff note on one request; the history refreshes when it lands. */
export function useBookingNote() {
  const m = useMutation({
    mutationFn: ({ id, text, by }: { id: Id; text: string; by?: string }) => bookings.addBookingNote(id, text, by),
    meta: { invalidates: [bookingQueries.all()], handlesErrors: true, success: "Note added" },
  });
  return { add: m.mutateAsync, busy: m.isPending };
}

/** Bulk actions on selected requests; both refresh the list when they land. */
export function useBookingBulk() {
  const meta = { invalidates: [bookingQueries.all()] };
  const requests = (n: number) => (n === 1 ? "1 request" : `${n} requests`);
  const setStatus = useMutation({ mutationFn: bookings.setBookingsStatus, meta: { ...meta, success: (_: unknown, v: unknown) => `${requests((v as { ids: Id[] }).ids.length)} updated` } });
  const remove = useMutation({ mutationFn: bookings.deleteBookings, meta: { ...meta, success: (_: unknown, ids: unknown) => `${requests((ids as Id[]).length)} deleted` } });
  return { setStatus: setStatus.mutateAsync, remove: remove.mutateAsync, busy: setStatus.isPending || remove.isPending };
}

// Monologues shown on public profiles; a write refreshes the public copy too.
export const monologueQueries = collectionQueries<Monologue>("monologues", monologues.listAllMonologues, { label: "monologues" });
export const monologuesResource: CollectionResource<Monologue, NewRow<Monologue>, Partial<Monologue>> = {
  noun: "Monologue",
  queries: monologueQueries,
  create: monologues.createMonologue,
  update: monologues.updateMonologue,
  remove: monologues.deleteMonologue,
  alsoInvalidates: [profileQueries.all()],
  handlesErrors: true,
};

/** Every public talent (ID, first name, photo) for pickers and the booking views. */
export const publicTalentQueries = {
  all: () => publicTalentKey,
  list: () =>
    queryOptions({
      queryKey: [...adminRoot, "public-talent", "list"] as const,
      queryFn: ({ signal }) => listProfiles({ page: 1, pageSize: 500, signal }).then((p) => p.items),
      staleTime: 5 * 60_000,
      meta: { label: "the public roster" },
    }),
};
