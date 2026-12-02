"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * An inline script that matters only on a full page load, before the first paint. React never runs a script it
 * creates in the browser (a client-side navigation) and warns about it, so there it renders nothing. While the page
 * hydrates it uses the server value, so the markup matches the server's; once hydrated the script is already
 * done and is dropped.
 */
export function FirstLoadScript({ code }: { code: string }) {
  const fromServer = useSyncExternalStore(
    subscribe,
    () => false,
    () => true,
  );
  return fromServer ? <script dangerouslySetInnerHTML={{ __html: code }} /> : null;
}
