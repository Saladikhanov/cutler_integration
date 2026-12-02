export const STALE_AFTER_MS = 3 * 24 * 60 * 60 * 1000;

export type Availability = {
  checkedAt?: string | null;
  entries?: { userId?: string | null; visible?: boolean | null; nextFree?: string | null }[] | null;
} | null;

type HasEasyweekId = { easyweekUserId?: string | null };

function isFresh(availability: Availability | undefined, now: number): boolean {
  if (!availability?.checkedAt) return false;
  const checked = Date.parse(availability.checkedAt);
  return !Number.isNaN(checked) && now - checked <= STALE_AFTER_MS;
}

export function isHidden(
  barber: HasEasyweekId,
  availability: Availability | undefined,
  now: number = Date.now(),
): boolean {
  if (!barber.easyweekUserId || !isFresh(availability, now)) return false;
  const entry = availability?.entries?.find((e) => e.userId === barber.easyweekUserId);
  return entry?.visible === false;
}

export type BarberStatus = {
  bookable: boolean;
  nextFree: string | null;
  nextFreeDays: number | null;
};

const NEXT_FREE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

export function todayInDnipro(now: number): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Kyiv" }).format(now);
}

function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

export function withStatus<T extends HasEasyweekId>(
  barbers: T[],
  availability: Availability | undefined,
  now: number = Date.now(),
): (T & BarberStatus)[] {
  const today = todayInDnipro(now);
  return barbers.map((barber) => {
    const bookable = Boolean(barber.easyweekUserId) && !isHidden(barber, availability, now);
    const raw = isFresh(availability, now)
      ? availability?.entries?.find((e) => e.userId === barber.easyweekUserId)?.nextFree
      : null;
    const nextFree =
      bookable && raw && NEXT_FREE.test(raw) && raw.slice(0, 10) >= today ? raw : null;
    const nextFreeDays = nextFree ? daysBetween(today, nextFree.slice(0, 10)) : null;
    return { ...barber, bookable, nextFree, nextFreeDays };
  });
}

function hash(text: string): number {
  let value = 5381;
  for (let i = 0; i < text.length; i++) value = (value * 33 + text.charCodeAt(i)) >>> 0;
  value ^= value >>> 16;
  value = Math.imul(value, 0x85ebca6b) >>> 0;
  value ^= value >>> 13;
  value = Math.imul(value, 0xc2b2ae35) >>> 0;
  return (value ^ (value >>> 16)) >>> 0;
}

export const TIE_WINDOW_DAYS = 2;

export function orderBarbers<T extends BarberStatus & HasEasyweekId>(
  barbers: T[],
  seed: string,
): T[] {
  const indexed = barbers.map((barber, index) => ({
    barber,
    index,
    day: barber.nextFree?.slice(0, 10) ?? null,
    turn: hash(`${seed}:${barber.easyweekUserId ?? index}`),
  }));
  const bookable = indexed
    .filter((entry) => entry.barber.bookable)
    .sort((a, b) => {
      if (a.day === b.day) return a.index - b.index;
      if (!a.day) return 1;
      if (!b.day) return -1;
      return a.day < b.day ? -1 : 1;
    });

  const groups: (typeof indexed)[] = [];
  for (const entry of bookable) {
    const group = groups.at(-1);
    const start = group?.[0].day ?? null;
    const sameGroup =
      group !== undefined &&
      (start === null
        ? entry.day === null
        : entry.day !== null && daysBetween(start, entry.day) <= TIE_WINDOW_DAYS);
    if (group && sameGroup) group.push(entry);
    else groups.push([entry]);
  }
  const rotated = groups.flatMap((group) =>
    [...group].sort((a, b) => a.turn - b.turn || a.index - b.index),
  );
  const others = indexed.filter((entry) => !entry.barber.bookable);
  return [...rotated, ...others].map(({ barber }) => barber);
}
