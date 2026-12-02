export const WIDGET_ORIGIN = "https://booking.easyweek.com.ua";

type WidgetMessageHandlers = {
  onWidgetLoaded: () => void;
  onPageview: (path: string) => void;
};

export function handleWidgetMessage(
  event: { origin: string; data: unknown },
  handlers: WidgetMessageHandlers,
) {
  if (event.origin !== WIDGET_ORIGIN) return;
  const data = event.data;
  if (typeof data !== "object" || data === null) return;
  const { type, hitType, path } = data as { type?: unknown; hitType?: unknown; path?: unknown };

  if (type === "trackers") {
    handlers.onWidgetLoaded();
  } else if (type === "track" && hitType === "pageview" && typeof path === "string") {
    handlers.onPageview(path);
  }
}

export function listenToWidget(handlers: WidgetMessageHandlers): () => void {
  const listener = (event: MessageEvent) => handleWidgetMessage(event, handlers);
  window.addEventListener("message", listener);
  return () => window.removeEventListener("message", listener);
}
