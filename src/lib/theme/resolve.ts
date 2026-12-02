export type ThemeChoice = "light" | "dark";

export const themeColorFor = (theme: ThemeChoice): string =>
  theme === "dark" ? "#222222" : "#fefefe";

export function applyThemeColor(theme: ThemeChoice, doc: Document = document) {
  doc
    .querySelectorAll('meta[name="theme-color"]')
    .forEach((tag) => tag.setAttribute("content", themeColorFor(theme)));
}

export const THEME_KEY = "theme";

type ReadableStorage = Pick<Storage, "getItem">;
type WritableStorage = Pick<Storage, "setItem">;
type RemovableStorage = Pick<Storage, "removeItem">;

export function parseStoredTheme(value: unknown): ThemeChoice | null {
  return value === "light" || value === "dark" ? value : null;
}

export function resolveTheme(stored: ThemeChoice | null, systemPrefersDark: boolean): ThemeChoice {
  return stored ?? (systemPrefersDark ? "dark" : "light");
}

export function parseStoredChoice(
  value: unknown,
): { theme: ThemeChoice; device: ThemeChoice } | null {
  if (typeof value !== "string") return null;
  const [theme, device, ...extra] = value.split(":");
  const choice = parseStoredTheme(theme);
  const under = parseStoredTheme(device);
  return choice && under && extra.length === 0 ? { theme: choice, device: under } : null;
}

export function readStoredTheme(
  storage: ReadableStorage | undefined,
  device: ThemeChoice,
): ThemeChoice | null {
  try {
    const stored = parseStoredChoice(storage?.getItem(THEME_KEY));
    return stored && stored.device === device ? stored.theme : null;
  } catch {
    return null;
  }
}

export function writeStoredTheme(
  storage: WritableStorage | undefined,
  theme: ThemeChoice,
  device: ThemeChoice,
): boolean {
  try {
    if (!storage) return false;
    storage.setItem(THEME_KEY, `${theme}:${device}`);
    return true;
  } catch {
    return false;
  }
}

export function clearStoredTheme(storage: RemovableStorage | undefined): void {
  try {
    storage?.removeItem(THEME_KEY);
  } catch {}
}

export function resetThemeColor(doc: Document = document) {
  doc.querySelectorAll('meta[name="theme-color"]').forEach((tag) => {
    const dark = (tag.getAttribute("media") ?? "").includes("dark");
    tag.setAttribute("content", themeColorFor(dark ? "dark" : "light"));
  });
}
