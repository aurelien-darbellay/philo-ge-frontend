import { apiAssetUrl } from "../../../api";
import styles from "./EventArtwork.module.css";

const backgroundClasses = [styles.bgRed, styles.bgBlue, styles.bgGrey, styles.bgLight] as const;
const barClasses = [styles.barHLeft, styles.barHRight, styles.barVLeft] as const;
const dotClasses = [styles.dotTopRight, styles.dotTopLeft, styles.dotMidRight] as const;

function mixSeed(seed: number): number {
  let hash = (seed + 0x9e3779b9) >>> 0;
  hash = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b) >>> 0;
  hash = Math.imul(hash ^ (hash >>> 13), 0xc2b2ae35) >>> 0;
  hash ^= hash >>> 16;
  return hash >>> 0;
}

export function EventArtwork({ seed, imagePath, className }: { seed: number; imagePath?: string | null; className?: string }) {
  const rootClass = [styles.artwork, imagePath && styles.withImage, className].filter(Boolean).join(" ");

  if (imagePath) {
    return <div className={rootClass}><img src={apiAssetUrl(imagePath)} alt="" /></div>;
  }

  const hash = mixSeed(seed);
  const background = backgroundClasses[hash & 3];
  const bar = barClasses[(hash >>> 2) % barClasses.length];
  const barAlt = (hash >>> 4) & 1 ? styles.shapeAlt : "";
  const dot = dotClasses[(hash >>> 5) % dotClasses.length];
  const dotLarge = (hash >>> 7) & 1 ? styles.dotLarge : "";
  const hasExtra = ((hash >>> 8) & 1) === 1;
  const extra = hasExtra ? <span className={`${styles.extra} ${(hash >>> 9) & 1 ? styles.shapeAlt : ""}`} /> : null;

  return <div className={`${rootClass} ${background}`} aria-hidden="true">
    <span className={`${styles.bar} ${bar} ${barAlt}`} />
    <span className={`${styles.dot} ${dot} ${dotLarge}`} />
    {extra}
  </div>;
}
