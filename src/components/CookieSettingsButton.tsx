"use client";

import { useTranslations } from "next-intl";
import { useAnalytics } from "@/components/AnalyticsProvider";

export function CookieSettingsButton() {
  const t = useTranslations("Footer");
  const { enabled, reopenBanner } = useAnalytics();
  if (!enabled) return null;
  return (
    <button
      type="button"
      onClick={reopenBanner}
      className="inline-flex min-h-11 items-center text-ui hover:underline"
    >
      {t("cookieSettings")}
    </button>
  );
}
