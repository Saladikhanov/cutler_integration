import { defineCliConfig } from "sanity/cli";

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID,
    dataset: process.env.SANITY_STUDIO_DATASET ?? "production",
  },
  // Hosted at https://cutler.sanity.studio (Sanity's own hosting, see plan.md).
  studioHost: "cutler",
  deployment: {
    appId: "ixirg9xhvhokbr8non5z4byr",
  },
});
