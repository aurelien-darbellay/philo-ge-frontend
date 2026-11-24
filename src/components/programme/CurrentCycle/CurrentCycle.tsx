import { useId } from "react";
import { Link } from "react-router-dom";
import { apiAssetUrl } from "../../../api";
import { useText } from "../../../i18n/useText";
import type { PublicCycle } from "../../../types";
import { MarkdownContent } from "../../ui/MarkdownContent/MarkdownContent";
import { CyclePartners } from "../CyclePartners/CyclePartners";
import { currentCycleText } from "./CurrentCycle.text";
import styles from "./CurrentCycle.module.css";

export type CurrentCycleKind = "current" | "upcoming" | "past";

export function selectCurrentCycle(cycles: PublicCycle[], today: string): { cycle: PublicCycle; kind: CurrentCycleKind } | null {
  if (cycles.length === 0) return null;
  const isActive = (cycle: PublicCycle) =>
    (!cycle.starts_on || cycle.starts_on <= today) && (!cycle.ends_on || cycle.ends_on >= today);
  const referenceDate = (cycle: PublicCycle) => cycle.starts_on ?? cycle.ends_on ?? "";

  const nextEventDate = (cycle: PublicCycle) => {
    let nearest: string | null = null;
    for (const event of cycle.events) {
      const day = event.starts_at.slice(0, 10);
      if (day < today) continue;
      if (nearest === null || day < nearest) nearest = day;
    }
    return nearest;
  };

  const withUpcomingEvent = cycles
    .map((cycle) => ({ cycle, nextEvent: nextEventDate(cycle) }))
    .filter((entry): entry is { cycle: PublicCycle; nextEvent: string } => entry.nextEvent !== null)
    .sort((left, right) => left.nextEvent.localeCompare(right.nextEvent)
      || Number(right.cycle.is_highlighted) - Number(left.cycle.is_highlighted)
      || referenceDate(right.cycle).localeCompare(referenceDate(left.cycle)))[0];
  if (withUpcomingEvent) {
    return { cycle: withUpcomingEvent.cycle, kind: isActive(withUpcomingEvent.cycle) ? "current" : "upcoming" };
  }

  const current = cycles.filter(isActive).sort((left, right) => referenceDate(right).localeCompare(referenceDate(left)))[0];
  if (current) return { cycle: current, kind: "current" };

  const upcoming = cycles
    .filter((cycle) => !isActive(cycle) && referenceDate(cycle) > today)
    .sort((left, right) => referenceDate(left).localeCompare(referenceDate(right)))[0];
  if (upcoming) return { cycle: upcoming, kind: "upcoming" };

  const past = cycles
    .filter((cycle) => !isActive(cycle) && referenceDate(cycle))
    .sort((left, right) => (left.ends_on ?? "").localeCompare(right.ends_on ?? ""))[0];
  if (past) return { cycle: past, kind: "past" };

  return null;
}

export function yearRange(cycle: PublicCycle): string {
  const start = cycle.starts_on?.slice(0, 4);
  const end = cycle.ends_on?.slice(0, 4);
  if (start && end) return start === end ? start : `${start}–${end}`;
  return start ?? end ?? "";
}

const kindLabels = { current: "currentCycle", upcoming: "upcomingCycle", past: "pastCycle" } as const;

export function CurrentCycle({ selected }: { selected: { cycle: PublicCycle; kind: CurrentCycleKind } | null }) {
  const text = useText(currentCycleText);
  const headingId = useId();
  if (!selected) return null;
  const { cycle, kind } = selected;
  const years = yearRange(cycle);

  return <section className={styles.section} aria-labelledby={headingId}>
    <div className={styles.heading}>
      <p className={styles.label}>
        <span className={styles[kind]}>{text[kindLabels[kind]]}</span>
        {years && <span className={styles.years}>: {years}</span>}
      </p>
      <h2 id={headingId}>{cycle.title}</h2>
    </div>
    <article className={styles.slide}>
      <div className={styles.visual}>
        {cycle.image_path
          ? <img src={apiAssetUrl(cycle.image_path)} alt="" />
          : <div className={styles.artwork} aria-hidden="true"><span>{text.cycle}</span><i /><i /></div>}
      </div>
      <div className={styles.content}>
        {cycle.description && <MarkdownContent value={cycle.description} />}
        <Link className={styles.link} to={`/cycles/${cycle.id}`}>{text.details}<span aria-hidden="true"> →</span></Link>
        <CyclePartners partners={cycle.partners} />
      </div>
    </article>
  </section>;
}
