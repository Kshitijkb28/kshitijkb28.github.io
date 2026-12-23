"use client";

import type { ReactNode } from "react";
import { m } from "motion/react";
import { usePreview, useStill } from "@/hooks/useStill";

const EASE = [0.16, 1, 0.3, 1] as const;

/** Whole-section entrance: a subtle fade/rise once the block scrolls into view. Final state under reduced motion and in the editor's preview. */
export function AboutReveal({ children, className }: { children: ReactNode; className?: string }) {
  const preview = usePreview();
  const still = useStill();
  if (preview) return <div className={className}>{children}</div>;
  return (
    <m.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      animate={still ? { opacity: 1, y: 0 } : undefined}
      viewport={{ once: true, amount: 0.1 }}
      transition={still ? { duration: 0 } : { duration: 0.7, ease: EASE }}
    >
      {children}
    </m.div>
  );
}
