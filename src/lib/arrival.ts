const ARRIVAL_MS = 150;

let release: number | undefined;

export function holdInstant(ms: number) {
  const root = document.documentElement;
  root.dataset.arrival = "";
  window.clearTimeout(release);
  release = window.setTimeout(() => {
    delete root.dataset.arrival;
  }, ms);
}

export function watchArrival(apply: () => void) {
  holdInstant(ARRIVAL_MS);
  apply();
  const frame = requestAnimationFrame(apply);
  window.addEventListener("scroll", apply, { passive: true });
  const stop = window.setTimeout(() => window.removeEventListener("scroll", apply), ARRIVAL_MS);
  return () => {
    cancelAnimationFrame(frame);
    window.clearTimeout(stop);
    window.removeEventListener("scroll", apply);
  };
}
