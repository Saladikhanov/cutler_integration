/**
 * How a picture is cropped by `object-fit: cover` with an `object-position`, as the numbers a shader needs: the
 * texture coordinate for a point (u, v) of the box (both 0 to 1, v up) is `(u * scaleX + offsetX, v * scaleY + offsetY)`.
 * `focusX` and `focusY` are the object-position in 0 to 1 (0 = left / top), as the page's own image uses.
 */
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
    // The box is wider: the picture fills its width and is cropped at the top and bottom.
    const scaleY = imageAspect / boxAspect;
    return { scaleX: 1, scaleY, offsetX: 0, offsetY: (1 - scaleY) * (1 - fy) };
  }
  const scaleX = boxAspect / imageAspect;
  return { scaleX, scaleY: 1, offsetX: (1 - scaleX) * fx, offsetY: 0 };
}

/** An `object-position` such as "50% 30%" as 0-to-1 numbers (0.5 and 0.5 when it is not in that form). */
export function parseObjectPosition(value: string | null | undefined): [number, number] {
  const match = /^\s*(-?[\d.]+)%\s+(-?[\d.]+)%\s*$/.exec(value ?? "");
  if (!match) return [0.5, 0.5];
  return [Number(match[1]) / 100, Number(match[2]) / 100];
}
