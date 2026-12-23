"use client";

import clsx from "clsx";
import { useLocalTime } from "@/hooks/useLocalTime";

interface Props {
  city: string;
  /** IANA zone, e.g. "Asia/Kolkata" */
  timeZone: string;
  className?: string;
}

/** Local time where the work happens ("GURUGRAM 14:32 IST"). The server renders the time's empty slot, so nothing shifts when it appears. */
export function Clock({ city, timeZone, className }: Props) {
  const time = useLocalTime(timeZone);
  return (
    <span className={clsx("label-mono inline-flex min-w-[9ch] items-center gap-2 text-muted", className)}>
      <span className="relative flex size-1.5 shrink-0">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-mint/70 motion-reduce:hidden" />
        <span className="relative inline-flex size-1.5 rounded-full bg-mint" />
      </span>
      <span className="wrap-anywhere min-w-0">
        {city.toUpperCase()} <span className={clsx("whitespace-nowrap", !time && "invisible")}>{time || "00:00 IST"}</span>
      </span>
    </span>
  );
}
