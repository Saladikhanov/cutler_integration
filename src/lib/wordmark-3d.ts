export type WordmarkSignals = {
  deviceMemory?: number;
  hardwareConcurrency?: number;
};

export const MIN_MEMORY_GB = 4;
export const MIN_CORES = 4;

export function canUseWordmark3D(signals: WordmarkSignals): boolean {
  if (signals.deviceMemory !== undefined && signals.deviceMemory < MIN_MEMORY_GB) return false;
  if (signals.hardwareConcurrency !== undefined && signals.hardwareConcurrency < MIN_CORES)
    return false;
  return true;
}

export function readWordmarkSignals(): WordmarkSignals {
  const nav = navigator as Navigator & { deviceMemory?: number };
  return {
    deviceMemory: nav.deviceMemory,
    hardwareConcurrency: navigator.hardwareConcurrency || undefined,
  };
}
