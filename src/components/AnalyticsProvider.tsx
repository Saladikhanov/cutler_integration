"use client";

import { GoogleAnalytics } from "@next/third-parties/google";
import dynamic from "next/dynamic";
import { useLocale } from "next-intl";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  CONSENT_EVENT,
  canLoadAnalytics,
  readConsent,
  writeConsent,
  type ConsentState,
} from "@/lib/analytics/consent";
import {
  createBrowserTracker,
  getCurrentLanguage,
  setCurrentConsent,
  setCurrentLanguage,
} from "@/lib/analytics/browser-tracker";
import type { EventName, EventParams } from "@/lib/analytics/events";
import { pageTypeFor, stripLocalePrefix } from "@/lib/analytics/page-type";

const ConsentBanner = dynamic(
  () => import("@/components/ConsentBanner").then((module) => module.ConsentBanner),
  { ssr: false },
);

type AnalyticsContextValue = {
  enabled: boolean;
  track: (name: EventName, params?: EventParams) => void;
  reopenBanner: () => void;
};

const AnalyticsContext = createContext<AnalyticsContextValue>({
  enabled: false,
  track: () => {},
  reopenBanner: () => {},
});

export const useAnalytics = () => useContext(AnalyticsContext);

function subscribe(onChange: () => void) {
  window.addEventListener(CONSENT_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CONSENT_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

type Props = { gaId?: string; children: ReactNode };

export function AnalyticsProvider({ gaId, children }: Props) {
  const locale = useLocale();
  const saved = useSyncExternalStore<ConsentState | "unknown">(
    subscribe,
    readConsent,
    () => "unknown",
  );
  const [visitChoice, setVisitChoice] = useState<ConsentState>("undecided");
  const [reopened, setReopened] = useState(false);

  const consent: ConsentState =
    saved === "unknown" ? "undecided" : saved !== "undecided" ? saved : visitChoice;
  useEffect(() => {
    setCurrentConsent(consent);
  }, [consent]);

  useEffect(() => {
    setCurrentLanguage(locale);
  }, [locale]);

  const enabled = Boolean(gaId);
  const loadTag = enabled && saved !== "unknown" && canLoadAnalytics(consent);

  useEffect(() => {
    if (!gaId) return;
    (window as unknown as Record<string, unknown>)[`ga-disable-${gaId}`] =
      !canLoadAnalytics(consent);
  }, [gaId, consent]);

  const [tracker] = useState(createBrowserTracker);

  const track = useCallback(
    (name: EventName, params: EventParams = {}) => {
      if (!enabled) return;
      const language = getCurrentLanguage();
      const pageType = pageTypeFor(stripLocalePrefix(window.location.pathname, language));
      tracker.track(name, { language, page_type: pageType, ...params });
    },
    [enabled, tracker],
  );

  const choose = useCallback((choice: "accepted" | "declined") => {
    writeConsent(choice);
    setVisitChoice(choice);
    setReopened(false);
    window.dispatchEvent(new Event(CONSENT_EVENT));
  }, []);

  const value = useMemo(
    () => ({ enabled, track, reopenBanner: () => setReopened(true) }),
    [enabled, track],
  );
  const showBanner = enabled && saved !== "unknown" && (consent === "undecided" || reopened);

  return (
    <AnalyticsContext.Provider value={value}>
      {children}
      {loadTag && gaId && <GoogleAnalytics gaId={gaId} />}
      {showBanner && <ConsentBanner onChoose={choose} focusOnShow={reopened} />}
    </AnalyticsContext.Provider>
  );
}
