"use client";

import { useSyncExternalStore } from "react";

const desktopViewportQuery = "(min-width: 64rem)";

function subscribe(onChange: () => void) {
  const mediaQuery = window.matchMedia(desktopViewportQuery);
  mediaQuery.addEventListener("change", onChange);
  return () => mediaQuery.removeEventListener("change", onChange);
}

function getSnapshot() {
  return window.matchMedia(desktopViewportQuery).matches;
}

function getServerSnapshot(): null {
  return null;
}

export function useDesktopViewport() {
  return useSyncExternalStore<boolean | null>(subscribe, getSnapshot, getServerSnapshot);
}
