"use client";

import { useTranslations } from "next-intl";
import { useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { BookingLink } from "@/components/BookingLink";
import { buttonClasses } from "@/components/Button";
import { ContactLink } from "@/components/ContactLink";
import { usePathname } from "@/i18n/navigation";
import { watchArrival } from "@/lib/arrival";
import { getBarIntent, subscribeBarIntent } from "@/lib/booking/bar-intent";
import { phoneHref } from "@/lib/format";

function isPrimaryBookOnScreen() {
  return [...document.querySelectorAll("[data-primary-book]")].some((target) => {
    const box = target.getBoundingClientRect();
    return box.bottom > 0 && box.top < window.innerHeight;
  });
}

export function MobileBar({ phone }: { phone?: string | null }) {
  const t = useTranslations("Common");
  const pathname = usePathname();
  const tel = phoneHref(phone);
  const barIntent = useSyncExternalStore(subscribeBarIntent, getBarIntent, () => null);
  const bar = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = document.documentElement;
    const element = bar.current;
    const apply = () => {
      const hidden = isPrimaryBookOnScreen();
      root.dataset.bar = hidden ? "off" : "on";
      if (hidden) element?.setAttribute("aria-hidden", "true");
      else element?.removeAttribute("aria-hidden");
    };
    const stop = watchArrival(apply);
    const observer =
      typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(apply);
    document.querySelectorAll("[data-primary-book]").forEach((target) => observer?.observe(target));
    return () => {
      stop();
      observer?.disconnect();
      delete root.dataset.bar;
    };
  }, [pathname]);

  return (
    <div
      ref={bar}
      data-mobile-bar
      className="fixed inset-x-0 bottom-0 z-30 flex h-(--mobile-bar-h) items-center gap-3 bar-shadow bg-surface px-4 transition-transform duration-200 motion-reduce:transition-none md:hidden"
    >
      <BookingLink
        location="mobile_bar"
        intent={barIntent?.intent}
        barberSlug={barIntent?.barberSlug}
        className={buttonClasses("primary", "min-w-0 flex-1")}
      >
        <span className="truncate">
          {barIntent?.name ? `${t("book")} · ${barIntent.name}` : t("book")}
        </span>
      </BookingLink>
      {tel && (
        <ContactLink
          method="phone"
          href={tel}
          className={buttonClasses("secondary", "flex-1 bg-bg! hover:bg-ink! active:bg-ink!")}
        >
          {t("call")}
        </ContactLink>
      )}
    </div>
  );
}
