"use client";

import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { nextIndex } from "@/lib/reviews";

const INTERVAL_MS = 6000;

type Position = { index: number; visible: number; count: number; atEnd: boolean };

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function ReviewsRow({ children }: { children: ReactNode }) {
  const t = useTranslations("Reviews");
  const ref = useRef<HTMLDivElement>(null);
  const onScreen = useRef(false);
  const [ready, setReady] = useState(false);
  const [canPlay, setCanPlay] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState<Position>({
    index: 0,
    visible: 1,
    count: 0,
    atEnd: false,
  });

  const measure = useCallback(() => {
    const row = ref.current;
    if (!row) return;
    const cards = [...row.children].filter(
      (child): child is HTMLElement => child instanceof HTMLElement,
    );
    if (cards.length === 0) return;
    const pitch = cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : row.clientWidth;
    const atEnd = row.scrollLeft >= row.scrollWidth - row.clientWidth - 1;
    const index = atEnd
      ? Math.max(0, cards.length - Math.max(1, Math.floor(row.clientWidth / pitch)))
      : Math.min(cards.length - 1, Math.round(row.scrollLeft / pitch));
    const visible = Math.max(1, Math.min(cards.length, Math.floor((row.clientWidth + 1) / pitch)));
    setPosition((now) =>
      now.index === index &&
      now.visible === visible &&
      now.count === cards.length &&
      now.atEnd === atEnd
        ? now
        : { index, visible, count: cards.length, atEnd },
    );
  }, []);

  const step = useCallback((direction: -1 | 1) => {
    const row = ref.current;
    if (!row) return;
    const cards = [...row.children].filter(
      (child): child is HTMLElement => child instanceof HTMLElement,
    );
    const pitch = cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : row.clientWidth;
    row.scrollBy({ left: direction * pitch, behavior: reducedMotion() ? "auto" : "smooth" });
  }, []);

  useEffect(() => {
    const row = ref.current;
    if (!row) return;
    const allowed = !reducedMotion();
    setReady(true);
    setCanPlay(allowed);
    setPlaying(allowed);
    measure();
    const frame = requestAnimationFrame(measure);
    const watcher = new IntersectionObserver(([entry]) => {
      onScreen.current = entry.isIntersecting;
    });
    watcher.observe(row);
    const stop = () => setPlaying(false);
    row.addEventListener("scroll", measure, { passive: true });
    row.addEventListener("pointerdown", stop);
    row.addEventListener("touchstart", stop, { passive: true });
    row.addEventListener("wheel", stop, { passive: true });
    row.addEventListener("keydown", stop);
    row.addEventListener("focusin", stop);
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      watcher.disconnect();
      row.removeEventListener("scroll", measure);
      row.removeEventListener("pointerdown", stop);
      row.removeEventListener("touchstart", stop);
      row.removeEventListener("wheel", stop);
      row.removeEventListener("keydown", stop);
      row.removeEventListener("focusin", stop);
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      const row = ref.current;
      if (!row || !onScreen.current || document.hidden) return;
      if (position.atEnd || nextIndex(position.index, position.count) === 0) {
        row.scrollTo({ left: 0, behavior: reducedMotion() ? "auto" : "smooth" });
      } else {
        step(1);
      }
    }, INTERVAL_MS);
    return () => clearInterval(timer);
  }, [playing, position.atEnd, position.index, position.count, step]);

  const control =
    "inline-flex size-11 items-center justify-center bg-surface text-ink transition-colors duration-150 active:bg-ink active:text-bg disabled:opacity-40 motion-reduce:transition-none [@media(hover:hover)]:hover:bg-ink [@media(hover:hover)]:hover:text-bg [@media(hover:hover)]:disabled:hover:bg-surface [@media(hover:hover)]:disabled:hover:text-ink";
  const icon = (d: string, fill = false) => (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-5"
      fill={fill ? "currentColor" : "none"}
    >
      <path d={d} stroke="currentColor" strokeWidth={fill ? 0 : 3} strokeLinecap="square" />
    </svg>
  );
  const first = position.index + 1;
  const last = Math.min(position.count, position.index + position.visible);

  return (
    <>
      <div
        ref={ref}
        role="group"
        tabIndex={0}
        aria-label={t("groupLabel")}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain max-sm:-mx-4 max-sm:scroll-px-4 max-sm:px-4 [scrollbar-width:none]"
      >
        {children}
      </div>
      <div className="mt-3 flex h-11 items-center justify-center gap-6">
        {ready && position.count > position.visible && (
          <>
            <button
              type="button"
              onClick={() => step(-1)}
              disabled={position.index === 0}
              aria-label={t("previous")}
              className={control}
            >
              {icon("M15 5l-7 7 7 7")}
            </button>
            <p className="text-small text-muted tabular-nums">
              <span aria-hidden="true">
                {first === last ? first : `${first}–${last}`} / {position.count}
              </span>
              <span className="sr-only">
                {t("counter", { index: first, count: position.count })}
              </span>
            </p>
            <button
              type="button"
              onClick={() => step(1)}
              disabled={position.atEnd}
              aria-label={t("next")}
              className={control}
            >
              {icon("M9 5l7 7-7 7")}
            </button>
            {canPlay && (
              <button
                type="button"
                onClick={() => setPlaying((now) => !now)}
                aria-label={playing ? t("pause") : t("play")}
                className={control}
              >
                {playing ? icon("M7 5h3v14H7zM14 5h3v14h-3z", true) : icon("M8 5l11 7-11 7z", true)}
              </button>
            )}
          </>
        )}
      </div>
    </>
  );
}
