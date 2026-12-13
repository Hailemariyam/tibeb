"use client";

import { useEffect, useLayoutEffect } from "react";

/** `useLayoutEffect` in the browser and `useEffect` during server rendering (avoids SSR warnings). */
export const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;
