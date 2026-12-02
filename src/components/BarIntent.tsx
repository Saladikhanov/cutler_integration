"use client";

import { useEffect } from "react";
import { setBarIntent } from "@/lib/booking/bar-intent";

export function BarIntent({
  userId,
  slug,
  name,
}: {
  userId?: string | null;
  slug: string;
  name?: string;
}) {
  useEffect(() => {
    setBarIntent({
      intent: { kind: "barber", userId: userId ?? undefined },
      barberSlug: slug,
      name,
    });
    return () => setBarIntent(null);
  }, [userId, slug, name]);
  return null;
}
