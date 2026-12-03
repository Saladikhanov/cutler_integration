"use client";

import { useLocale } from "next-intl";
import { createContext, useContext, useEffect, useMemo, type ReactNode } from "react";
import { useAnalytics } from "@/components/AnalyticsProvider";
import { bookingConfig } from "@/lib/booking/config";
import type { BookingIntent } from "@/lib/booking/intents";
import { createExitWatcher } from "@/lib/booking/exit";
import { listenToWidget } from "@/lib/booking/messages";
import {
  createWidgetLoader,
  injectScript,
  type WidgetConstructor,
} from "@/lib/booking/widget-loader";

type BookingContextValue = {
  fallbackUrl: string;
  open: (intent: BookingIntent) => Promise<boolean>;
};

const BookingContext = createContext<BookingContextValue>({
  fallbackUrl: bookingConfig.fallbackUrl,
  open: async () => false,
});

export const useBooking = () => useContext(BookingContext);

type Props = {
  branchId?: string;
  fallbackUrl?: string;
  children: ReactNode;
};

export function BookingProvider({ branchId, fallbackUrl, children }: Props) {
  const locale = useLocale();
  const { track } = useAnalytics();

  const loader = useMemo(
    () =>
      createWidgetLoader({
        scriptUrl: bookingConfig.scriptUrl,
        widgetUrl: bookingConfig.widgetUrl,
        branchId,
        injectScript,
        getConstructor: () =>
          (window as unknown as { EasyWeekWidget?: WidgetConstructor }).EasyWeekWidget,
        timeoutMs: bookingConfig.timeoutMs,
        onOpen: () => track("booking_widget_open"),
      }),
    [branchId, track],
  );

  useEffect(
    () =>
      listenToWidget({
        onWidgetLoaded: loader.notifyFrameLoaded,
        onPageview: (path) => {
          if (bookingConfig.completionVerified && path.endsWith("/thank-you"))
            track("booking_completed");
        },
      }),
    [loader, track],
  );

  const exit = useMemo(() => createExitWatcher(() => loader.hide()), [loader]);

  useEffect(() => exit.start(), [exit]);

  useEffect(() => {
    const events = ["pointerdown", "touchstart", "keydown", "scroll", "pointermove"] as const;
    const stop = () => events.forEach((name) => window.removeEventListener(name, preload));
    function preload() {
      stop();
      void loader.load(locale);
    }
    events.forEach((name) => window.addEventListener(name, preload, { passive: true }));
    return stop;
  }, [loader, locale]);

  const value = useMemo<BookingContextValue>(
    () => ({
      fallbackUrl: fallbackUrl ?? bookingConfig.fallbackUrl,
      open: async (intent) => {
        const opened = await loader.open(locale, intent);
        if (opened) exit.opened();
        return opened;
      },
    }),
    [loader, exit, locale, fallbackUrl],
  );

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}
