/** A random order of the photos 0 to count - 1 (Fisher-Yates), so every order is equally likely. */
export function shuffledOrder(count: number, random: () => number = Math.random): number[] {
  const order = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

/**
 * An order saved as "2,0,3,1" (by the inline script below), or null unless it is exactly each of 0 to count - 1 once:
 * anything else (missing, duplicates, out of range, not numbers) is ignored and a fresh shuffle is used instead.
 */
export function parseOrder(value: string | null | undefined, count: number): number[] | null {
  if (!value) return null;
  const order = value.split(",").map((part) => (/^\d+$/.test(part) ? Number(part) : Number.NaN));
  if (order.length !== count || order.some((n) => !Number.isInteger(n) || n >= count)) return null;
  return new Set(order).size === count ? order : null;
}

/**
 * Runs inline right after the home hero's photos, before the first paint, and picks this visit's order: it saves the
 * order as `data-order` and the first photo as `data-current`, which the stylesheet turns into the visible picture. So
 * the first photo is random and never flashes the wrong one first. Inline scripts do not run on a client-side
 * navigation; the component then shuffles for itself. Without scripts the first photo in the Studio shows.
 */
export const heroPhotosInitScript = `(function(){var c=document.querySelector('[data-hero-photo]');if(!c)return;var n=c.children.length,a=[],i,j,t;for(i=0;i<n;i++)a.push(i);for(i=n-1;i>0;i--){j=Math.floor(Math.random()*(i+1));t=a[i];a[i]=a[j];a[j]=t}c.setAttribute('data-order',a.join(','));c.setAttribute('data-current',String(a[0]))})()`;
