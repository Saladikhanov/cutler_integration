export function shuffledOrder(count: number, random: () => number = Math.random): number[] {
  const order = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

export function parseOrder(value: string | null | undefined, count: number): number[] | null {
  if (!value) return null;
  const order = value.split(",").map((part) => (/^\d+$/.test(part) ? Number(part) : Number.NaN));
  if (order.length !== count || order.some((n) => !Number.isInteger(n) || n >= count)) return null;
  return new Set(order).size === count ? order : null;
}

export const heroPhotosInitScript = `(function(){var c=document.querySelector('[data-hero-photo]');if(!c)return;var n=c.children.length,a=[],i,j,t;for(i=0;i<n;i++)a.push(i);for(i=n-1;i>0;i--){j=Math.floor(Math.random()*(i+1));t=a[i];a[i]=a[j];a[j]=t}c.setAttribute('data-order',a.join(','));c.setAttribute('data-current',String(a[0]));var f=c.children[a[0]],m=f&&f.querySelector('img');if(m){m.setAttribute('loading','eager');m.setAttribute('fetchpriority','high')}})()`;
