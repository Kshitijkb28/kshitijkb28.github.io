"use client";

import { createContext, useContext } from "react";
import { useReducedMotion } from "./useMediaQuery";

/**
 * True inside the in-page editor's preview: sections render in their final state with no entrance, split text or count-up,
 * because React re-renders that text on every keystroke and GSAP must not hide or rewrite what React owns.
 */
export const PreviewContext = createContext(false);

export function usePreview(): boolean {
  return useContext(PreviewContext);
}

/** Final state, no animation: the editor's preview or reduced motion. */
export function useStill(): boolean {
  const reduced = useReducedMotion();
  return usePreview() || reduced;
}
