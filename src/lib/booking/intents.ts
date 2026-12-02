export type WidgetInstance = {
  show(): void;
  hide(): void;
  destroy(): void;
  setBranch(branchId: string): void;
  setUser(userId: string, branchId: string): void;
  setProduct(productId: string, branchId: string, userId?: string): void;
};

export type BookingIntent =
  | { kind: "default" }
  | { kind: "barber"; userId?: string }
  | { kind: "service"; productId: string; userId?: string };

type WidgetInternals = {
  _url?: Record<string, unknown>;
  iframe?: { contentWindow?: { location: { href: string } } | null };
  url?: string;
  show(callback?: () => void): void;
};

function openService(widget: WidgetInstance, productId: string, branchId: string): boolean {
  const internals = widget as unknown as WidgetInternals;
  if (!internals._url || typeof internals.show !== "function") return false;
  Object.assign(internals._url, {
    branchId,
    productId,
    userId: null,
    team: false,
    giftCardId: null,
    membershipId: null,
    postfix: "users",
  });
  internals.show(() => {
    const frame = internals.iframe?.contentWindow;
    if (frame && typeof internals.url === "string") frame.location.href = internals.url;
  });
  return true;
}

export function applyIntent(
  widget: WidgetInstance,
  intent: BookingIntent,
  branchId: string | undefined,
) {
  if (!branchId) {
    widget.show();
    return;
  }
  const parts = (widget as unknown as WidgetInternals)._url;
  const serviceFirst = intent.kind === "service" && !intent.userId;
  if (parts && !serviceFirst) parts.postfix = "";
  if (intent.kind === "barber" && intent.userId) {
    widget.setUser(intent.userId, branchId);
  } else if (intent.kind === "service" && intent.userId) {
    widget.setProduct(intent.productId, branchId, intent.userId);
  } else if (intent.kind === "service" && openService(widget, intent.productId, branchId)) {
    return;
  } else {
    widget.setBranch(branchId);
  }
}
