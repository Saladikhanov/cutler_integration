import { createClient } from "@sanity/client";

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET;
const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION;

export const isSanityConfigured = Boolean(projectId && dataset && apiVersion);

export const sanityClient = createClient({
  projectId: projectId ?? "unconfigured",
  dataset: dataset ?? "production",
  apiVersion: apiVersion ?? "2026-01-01",
  useCdn: false,
});
