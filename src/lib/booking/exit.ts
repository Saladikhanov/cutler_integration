export function createExitWatcher(hide: () => void) {
  let isOpen = false;
  let observer: MutationObserver | undefined;

  const stopObserving = () => {
    observer?.disconnect();
    observer = undefined;
  };

  const widgetVisible = () => {
    const el = document.querySelector(".EWBookingWidget");
    if (el) return !el.classList.contains("EWBookingWidget_hidden");
    return document.body.style.overflow === "hidden";
  };

  const hasOurStep = () => Boolean((history.state as { ewOpen?: boolean } | null)?.ewOpen);

  const onPopState = () => {
    if (!isOpen) return;
    isOpen = false;
    stopObserving();
    hide();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Escape" || !isOpen) return;
    if (hasOurStep()) history.back();
    else onPopState();
  };

  function opened() {
    if (isOpen) return;
    isOpen = true;
    history.pushState({ ...(history.state ?? {}), ewOpen: true }, "");
    let seenVisible = widgetVisible();
    observer = new MutationObserver(() => {
      if (!isOpen) return;
      if (widgetVisible()) {
        seenVisible = true;
        return;
      }
      if (!seenVisible) return;
      isOpen = false;
      stopObserving();
      if (hasOurStep()) history.back();
    });
    const targets = [document.querySelector(".EWBookingWidget"), document.body];
    for (const target of targets) {
      if (target)
        observer.observe(target, { attributes: true, attributeFilter: ["style", "class"] });
    }
  }

  function start() {
    window.addEventListener("popstate", onPopState);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("popstate", onPopState);
      window.removeEventListener("keydown", onKeyDown);
      stopObserving();
      isOpen = false;
    };
  }

  return { opened, start };
}
