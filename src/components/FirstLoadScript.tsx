"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

export function FirstLoadScript({ code }: { code: string }) {
  const fromServer = useSyncExternalStore(
    subscribe,
    () => false,
    () => true,
  );
  return fromServer ? <script dangerouslySetInnerHTML={{ __html: code }} /> : null;
}
