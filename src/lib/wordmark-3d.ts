/** What the browser tells us about the visitor's device and connection. A missing value is `undefined`, never a "no". */
export type WordmarkSignals = {
  reducedMotion: boolean;
  saveData?: boolean;
  /** `navigator.connection.effectiveType`: "slow-2g", "2g", "3g" or "4g" (absent in Safari and Firefox). */
  effectiveType?: string;
  /** `navigator.deviceMemory` in GB (Chromium only). */
  deviceMemory?: number;
  hardwareConcurrency?: number;
};

export const MIN_MEMORY_GB = 4;
export const MIN_CORES = 4;

/**
 * Whether the giant hero wordmark may be upgraded to the 3D one (specs/003-hero-wordmark-3d, FR-002). Only a signal
 * that is present and negative blocks it: Safari and iOS report no connection type, and they must not be left out for
 * that. The frame-rate test in the 3D chunk is the final judge for every browser.
 */
export function canUseWordmark3D(signals: WordmarkSignals): boolean {
  if (signals.reducedMotion || signals.saveData === true) return false;
  if (signals.effectiveType !== undefined && signals.effectiveType !== "4g") return false;
  if (signals.deviceMemory !== undefined && signals.deviceMemory < MIN_MEMORY_GB) return false;
  if (signals.hardwareConcurrency !== undefined && signals.hardwareConcurrency < MIN_CORES)
    return false;
  return true;
}

type NetworkInformation = {
  saveData?: boolean;
  effectiveType?: string;
  addEventListener?: (type: "change", listener: () => void) => void;
  removeEventListener?: (type: "change", listener: () => void) => void;
};

/** The connection object, where the browser has one. */
export function getConnection(): NetworkInformation | undefined {
  return (navigator as Navigator & { connection?: NetworkInformation }).connection;
}

/** Reads the signals from the browser. Call it only in the browser. */
export function readWordmarkSignals(): WordmarkSignals {
  const connection = getConnection();
  const nav = navigator as Navigator & { deviceMemory?: number };
  return {
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    saveData: connection?.saveData,
    effectiveType: connection?.effectiveType,
    deviceMemory: nav.deviceMemory,
    hardwareConcurrency: navigator.hardwareConcurrency || undefined,
  };
}
