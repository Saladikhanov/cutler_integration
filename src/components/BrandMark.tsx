/**
 * The brand mark: the C of the wordmark in the dark ink on a square of the accent color, the same picture as the
 * favicon. It is drawn from CSS (the accent as the fill, the C as a mask of `public/brand/logo-c.svg`), so it follows
 * the accent token live, which an image file such as the favicon cannot. The size comes from the class (for example
 * `size-14`); it is decorative, and the C takes 68% of the height, as in the favicon.
 */
export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`relative block aspect-square bg-accent ${className}`.trim()}
    >
      <span
        className="absolute inset-x-[27.6%] inset-y-[16%] bg-on-accent"
        style={{
          maskImage: "url(/brand/logo-c.svg)",
          maskRepeat: "no-repeat",
          maskSize: "contain",
          maskPosition: "center",
          WebkitMaskImage: "url(/brand/logo-c.svg)",
          WebkitMaskRepeat: "no-repeat",
          WebkitMaskSize: "contain",
          WebkitMaskPosition: "center",
        }}
      />
    </span>
  );
}
