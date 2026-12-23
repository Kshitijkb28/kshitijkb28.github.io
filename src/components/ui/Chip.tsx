import clsx from "clsx";
import type { ReactNode } from "react";

/** Non-interactive mono tag. 32px tall (36px when `size="md"`); text too long for its row wraps inside the chip. */
export function Chip({ children, className, size = "sm", style }: { children: ReactNode; className?: string; size?: "sm" | "md"; style?: React.CSSProperties }) {
  return (
    <span
      style={style}
      className={clsx(
        "wrap-anywhere inline-flex max-w-full items-center rounded-2xl border border-line bg-ink/40 px-3 py-1 font-mono text-[0.72rem] leading-[1.4] tracking-[0.04em] text-text/90",
        size === "sm" ? "min-h-8" : "min-h-9 text-[0.78rem]",
        className,
      )}
    >
      {children}
    </span>
  );
}
