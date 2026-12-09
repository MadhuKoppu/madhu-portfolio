"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

/** True only after hydration, without a setState-in-effect round trip. */
export function useMounted() {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
}
