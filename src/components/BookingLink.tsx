"use client";

import { useState, type MouseEvent, type ReactNode } from "react";
import { useAnalytics } from "@/components/AnalyticsProvider";
import type { BookingIntent } from "@/lib/booking/intents";
import { useBooking } from "./BookingProvider";

export type CtaLocation =
  "header" | "hero" | "services" | "barbers_card" | "barber_page" | "mobile_bar" | "contact";

type Props = {
  intent?: BookingIntent;
  location?: CtaLocation;
  primary?: boolean;
  barberSlug?: string;
  className?: string;
  children: ReactNode;
};

export function BookingLink({
  intent = { kind: "default" },
  location,
  barberSlug,
  primary,
  className,
  children,
}: Props) {
  const { fallbackUrl, open } = useBooking();
  const { track } = useAnalytics();
  const [pending, setPending] = useState(false);

  async function onClick(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    if (pending) return;
    track("booking_cta_click", { cta_location: location, barber_slug: barberSlug });
    setPending(true);
    const opened = await open(intent);
    setPending(false);
    if (!opened) window.location.assign(fallbackUrl);
  }

  return (
    <a
      href={fallbackUrl}
      onClick={onClick}
      data-primary-book={primary ? "" : undefined}
      aria-busy={pending}
      className={`aria-busy:cursor-progress ${className ?? ""}`.trim()}
    >
      {children}
    </a>
  );
}
