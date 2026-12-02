export type WordmarkSignals = {
  reducedMotion: boolean;
  saveData?: boolean;
  effectiveType?: string;
  deviceMemory?: number;
  hardwareConcurrency?: number;
};

export const MIN_MEMORY_GB = 4;
export const MIN_CORES = 4;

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

export function getConnection(): NetworkInformation | undefined {
  return (navigator as Navigator & { connection?: NetworkInformation }).connection;
}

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
