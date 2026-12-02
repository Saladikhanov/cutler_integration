import { hasBothLanguages, type LocalizedField } from "./localize";

export const MIN_WORKS = 3;

type Image = { asset?: unknown } | null | undefined;

type BarberContentInput = {
  photo?: Image;
  shortDescription?: LocalizedField;
  works?: ReadonlyArray<Image> | null;
};

export type MissingContent = "photo" | "description" | "works";

const realWorks = (works: BarberContentInput["works"]) =>
  (works ?? []).filter((work) => Boolean(work?.asset));

export function missingBarberContent(barber: BarberContentInput): MissingContent[] {
  const missing: MissingContent[] = [];
  if (!barber.photo?.asset) missing.push("photo");
  if (!hasBothLanguages(barber.shortDescription)) missing.push("description");
  if (realWorks(barber.works).length < MIN_WORKS) missing.push("works");
  return missing;
}

export function isBarberComplete(barber: BarberContentInput): boolean {
  return missingBarberContent(barber).length === 0;
}

export function heroNameSize(name: string): number {
  const longest = Math.max(
    1,
    ...name
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => [...word].length),
  );
  return Math.min(22, Math.round((80 / (longest * 0.5)) * 10) / 10);
}

export function heroNameRows(name: string): string[] {
  return name.split(/\s+/).filter(Boolean);
}

export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] ?? "";
}

export function withExperienceYears(
  text: string | undefined,
  years: number | null,
  format: (years: number) => string,
): string | undefined {
  if (!text) return text;
  return years === null ? text : text.replaceAll("{years}", format(years));
}
