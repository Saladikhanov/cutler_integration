import { TAGS } from "./tags";

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_SLUG_LENGTH = 200;

type PublishedDocument = { _type?: string; slug?: string | null } | null | undefined;

export function tagsForDocument(document: PublishedDocument): string[] {
  switch (document?._type) {
    case "service":
      return [TAGS.service];
    case "barber": {
      const slug = document.slug;
      const usable = typeof slug === "string" && slug.length <= MAX_SLUG_LENGTH && SLUG.test(slug);
      return usable ? [TAGS.barber, TAGS.barberSlug(slug)] : [TAGS.barber];
    }
    case "barberAvailability":
      return [TAGS.barber];
    case "shopDetails":
      return [TAGS.shopDetails];
    case "customerReviews":
      return [TAGS.reviews];
    case "siteSettings":
      return [TAGS.siteSettings];
    default:
      return [];
  }
}
