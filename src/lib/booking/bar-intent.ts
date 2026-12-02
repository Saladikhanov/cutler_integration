import type { BookingIntent } from "./intents";

export type BarIntent = { intent: BookingIntent; barberSlug?: string; name?: string } | null;

let current: BarIntent = null;
const listeners = new Set<() => void>();

export const getBarIntent = (): BarIntent => current;

export function subscribeBarIntent(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setBarIntent(next: BarIntent) {
  current = next;
  listeners.forEach((listener) => listener());
}
