import { useEffect, useState } from "react";
import { api } from "../api";
import type { PublicCycle, PublicEvent } from "../types";

export type FeaturedContent =
  | { kind: "cycle"; value: PublicCycle }
  | { kind: "event"; value: PublicEvent };

export function featuredFromHighlight(content: FeaturedContent): boolean {
  if (content.kind === "cycle") return true;
  // A published event starting today or later was served by the upcoming-event
  // query, so it is labelled as the next event even when it is starred; the
  // highlight label is reserved for the fallback path (no upcoming event).
  if (content.value.status !== "published") return true;
  return content.value.starts_at.slice(0, 10) < localDateValue(new Date());
}

function localDateValue(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function useFeaturedContent(): FeaturedContent | null {
  const [content, setContent] = useState<FeaturedContent | null>(null);

  useEffect(() => {
    let active = true;

    void Promise.allSettled([api.highlightedCycle(), api.highlightedEvent()]).then(([cycleResult, eventResult]) => {
      if (!active) return;

      const cycle = cycleResult.status === "fulfilled" ? cycleResult.value.cycle : null;
      const event = eventResult.status === "fulfilled" ? eventResult.value.event : null;

      if (event) setContent({ kind: "event", value: event });
      else if (cycle) setContent({ kind: "cycle", value: cycle });
      else setContent(null);
    });

    return () => {
      active = false;
    };
  }, []);

  return content;
}
