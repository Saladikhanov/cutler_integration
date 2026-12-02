"use client";

import type { AnchorHTMLAttributes } from "react";
import { useAnalytics } from "@/components/AnalyticsProvider";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & {
  method: string;
};

export function ContactLink({ method, onClick, ...props }: Props) {
  const { track } = useAnalytics();
  return (
    <a
      {...props}
      onClick={(event) => {
        track("click_contact", { contact_method: method });
        onClick?.(event);
      }}
    />
  );
}
