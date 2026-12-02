import type { HTMLAttributes } from "react";

export function VisuallyHidden({ className = "", ...props }: HTMLAttributes<HTMLSpanElement>) {
  return <span {...props} className={`sr-only ${className}`.trim()} />;
}
