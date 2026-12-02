import { sendGAEvent } from "@next/third-parties/google";
import { bookingConfig } from "@/lib/booking/config";
import type { ConsentState } from "./consent";
import { createTracker } from "./events";

let currentConsent: ConsentState = "undecided";

export function setCurrentConsent(state: ConsentState) {
  currentConsent = state;
}

let currentLanguage = "uk";

export function setCurrentLanguage(language: string) {
  currentLanguage = language;
}

export const getCurrentLanguage = () => currentLanguage;

export function createBrowserTracker() {
  return createTracker({
    consent: () => currentConsent,
    send: (name, params) => sendGAEvent("event", name, params),
    now: () => Date.now(),
    completionVerified: () => bookingConfig.completionVerified,
  });
}
