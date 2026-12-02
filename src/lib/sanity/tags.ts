export const TAGS = {
  service: "service",
  barber: "barber",
  barberSlug: (slug: string) => `barber:${slug}`,
  shopDetails: "shopDetails",
  siteSettings: "siteSettings",
  reviews: "reviews",
} as const;
