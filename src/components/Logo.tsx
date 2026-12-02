import { useTranslations } from "next-intl";

type LogoProps = {
  variant?: "full" | "wordmark";
  className?: string;
};

const files = {
  full: { src: "/brand/logo.svg", ratio: "3859 / 1487" },
  wordmark: { src: "/brand/logo-wordmark.svg", ratio: "3276 / 845" },
} as const;

export function Logo({ variant = "full", className = "" }: LogoProps) {
  const t = useTranslations("Common");
  const { src, ratio } = files[variant];
  return (
    <span
      role="img"
      aria-label={t("logoLabel")}
      translate="no"
      className={`block bg-current [forced-color-adjust:none] ${className}`.trim()}
      style={{
        aspectRatio: ratio,
        maskImage: `url(${src})`,
        maskRepeat: "no-repeat",
        maskSize: "contain",
        maskPosition: "left center",
        WebkitMaskImage: `url(${src})`,
        WebkitMaskRepeat: "no-repeat",
        WebkitMaskSize: "contain",
        WebkitMaskPosition: "left center",
      }}
    />
  );
}
