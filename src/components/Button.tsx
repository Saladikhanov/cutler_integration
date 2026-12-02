import type { AnchorHTMLAttributes } from "react";

export type ButtonVariant = "primary" | "secondary";

const base =
  "inline-flex min-h-11 items-center justify-center rounded-control px-3 py-2 sm:px-6 text-ui transition-colors duration-150 motion-reduce:transition-none";

const variants: Record<ButtonVariant, string> = {
  primary: "btn-primary bg-accent text-on-accent hover:text-bg active:text-bg",
  secondary: "bg-surface text-ink hover:bg-ink hover:text-bg active:bg-ink active:text-bg",
};

export function buttonClasses(variant: ButtonVariant = "primary", extra = ""): string {
  return `${base} ${variants[variant]}${extra ? ` ${extra}` : ""}`;
}

type ButtonProps = AnchorHTMLAttributes<HTMLAnchorElement> & { variant?: ButtonVariant };

export function Button({ variant = "primary", className, ...props }: ButtonProps) {
  return <a {...props} className={buttonClasses(variant, className)} />;
}
