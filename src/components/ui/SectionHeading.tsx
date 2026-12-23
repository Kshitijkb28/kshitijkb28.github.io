import type { ReactNode } from "react";
import clsx from "clsx";
import type { SectionMeta } from "@/data/view";

interface Props {
  meta: SectionMeta;
  className?: string;
  /** The in-page editor's button for this section (only in its preview). */
  action?: ReactNode;
}

/**
 * Section header: hairline, mono index ("01 / About"), contrast-word title (200 + 800) and a mono annotation.
 * The h2 id is `${meta.id}-title`; the parent <section> should use aria-labelledby with it.
 */
export function SectionHeading({ meta, className, action }: Props) {
  const [light, bold] = meta.title;
  return (
    <header className={clsx("hairline pt-5 md:pt-6", className)}>
      <div className="flex items-baseline justify-between gap-4">
        <p className="label-mono shrink-0 text-muted">
          <span className="text-tangerine">{meta.index}</span>
          <span aria-hidden="true"> / </span>
          <span className="sr-only">— </span>
          {meta.label}
        </p>
        {meta.annotation ? <p className="label-mono wrap-anywhere hidden min-w-0 text-right text-muted sm:block">{meta.annotation}</p> : null}
      </div>
      <h2 id={`${meta.id}-title`} className="font-display text-step-3 wrap-anywhere mt-5 max-w-[14ch] text-text md:mt-7">
        <span className="font-extralight">{light}</span> <span className="font-extrabold">{bold}</span>
      </h2>
      {action ? <div className="mt-5">{action}</div> : null}
    </header>
  );
}
