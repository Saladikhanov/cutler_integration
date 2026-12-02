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
