export function coverTransform(
  imageAspect: number,
  boxAspect: number,
  focusX: number,
  focusY: number,
): { scaleX: number; scaleY: number; offsetX: number; offsetY: number } {
  if (!(imageAspect > 0) || !(boxAspect > 0))
    return { scaleX: 1, scaleY: 1, offsetX: 0, offsetY: 0 };
  const fx = Math.min(Math.max(focusX, 0), 1);
  const fy = Math.min(Math.max(focusY, 0), 1);
  if (boxAspect > imageAspect) {
    const scaleY = imageAspect / boxAspect;
    return { scaleX: 1, scaleY, offsetX: 0, offsetY: (1 - scaleY) * (1 - fy) };
  }
  const scaleX = boxAspect / imageAspect;
  return { scaleX, scaleY: 1, offsetX: (1 - scaleX) * fx, offsetY: 0 };
}

export function parseObjectPosition(value: string | null | undefined): [number, number] {
  const match = /^\s*(-?[\d.]+)%\s+(-?[\d.]+)%\s*$/.exec(value ?? "");
  if (!match) return [0.5, 0.5];
  return [Number(match[1]) / 100, Number(match[2]) / 100];
}
