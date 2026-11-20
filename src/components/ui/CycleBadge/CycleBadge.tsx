import { Link } from "react-router-dom";
import { useText } from "../../../i18n/useText";
import { cycleBadgeText } from "./CycleBadge.text";
import styles from "./CycleBadge.module.css";

/** Bordered uppercase tag naming the event's cycle, linked to the cycle page;
 *  renders the localized "out of cycle" label as inert text without a cycle. */
export function CycleBadge({ cycle }: { cycle: { id: number; title: string } | null }) {
  const text = useText(cycleBadgeText);
  const label = cycle?.title ?? text.outOfCycle;
  return cycle
    ? <Link className={styles.badge} to={`/cycles/${cycle.id}`}>{label}</Link>
    : <span className={styles.badge}>{label}</span>;
}
