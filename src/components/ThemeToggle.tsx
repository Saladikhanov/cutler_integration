"use client";

import { useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";
import {
  applyThemeColor,
  clearStoredTheme,
  parseStoredTheme,
  resetThemeColor,
  resolveTheme,
  writeStoredTheme,
  type ThemeChoice,
} from "@/lib/theme/resolve";

const DARK_QUERY = "(prefers-color-scheme: dark)";
const CHANGE_EVENT = "cutler:theme-change";

function currentTheme(): ThemeChoice {
  const applied = parseStoredTheme(document.documentElement.getAttribute("data-theme"));
  return resolveTheme(applied, window.matchMedia(DARK_QUERY).matches);
}

const deviceTheme = (): ThemeChoice => (window.matchMedia(DARK_QUERY).matches ? "dark" : "light");

function followDevice() {
  document.documentElement.removeAttribute("data-theme");
  clearStoredTheme(window.localStorage);
  resetThemeColor();
}

function subscribe(onChange: () => void) {
  const query = window.matchMedia(DARK_QUERY);
  const onDeviceChange = () => {
    followDevice();
    onChange();
  };
  query.addEventListener("change", onDeviceChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    query.removeEventListener("change", onDeviceChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

export function ThemeToggle() {
  const t = useTranslations("ThemeToggle");
  const theme = useSyncExternalStore<ThemeChoice | null>(subscribe, currentTheme, () => null);

  function toggle() {
    const next: ThemeChoice = currentTheme() === "dark" ? "light" : "dark";
    if (next === deviceTheme()) {
      followDevice();
    } else {
      document.documentElement.setAttribute("data-theme", next);
      applyThemeColor(next);
      writeStoredTheme(window.localStorage, next, deviceTheme());
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={theme === null ? undefined : theme === "dark"}
      className={`inline-flex size-11 items-center justify-center rounded-control bg-surface text-ink transition-colors duration-150 hover:bg-ink hover:text-bg motion-reduce:transition-none ${
        theme === null ? "invisible" : ""
      }`}
    >
      <span className="sr-only">{t("label")}</span>
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none">
        <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="3" />
        <path d="M12 4a8 8 0 0 0 0 16z" fill="currentColor" />
      </svg>
    </button>
  );
}
