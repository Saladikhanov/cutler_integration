import { WIDGET_ORIGIN } from "./messages";

export const bookingConfig = {
  scriptUrl: `${WIDGET_ORIGIN}/widget.js`,
  widgetUrl: process.env.NEXT_PUBLIC_EASYWEEK_WIDGET_URL || `${WIDGET_ORIGIN}/cutler`,
  fallbackUrl: process.env.NEXT_PUBLIC_EASYWEEK_BOOKING_URL || "https://cutler.easyweek.com.ua/",
  timeoutMs: 4000,
  completionVerified: false,
};
