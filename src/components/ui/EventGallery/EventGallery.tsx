import { useEffect, useRef, useState } from "react";
import { useText } from "../../../i18n/useText";
import { apiAssetUrl } from "../../../api";
import type { EventImage } from "../../../types";
import { eventGalleryText } from "./EventGallery.text";
import styles from "./EventGallery.module.css";

/** Decorative grid of an event's gallery images with a lightbox; images carry
 *  no caption or alt text, so every thumbnail and preview is aria-hidden. */
export function EventGallery({ images }: { images: EventImage[] }) {
  const text = useText(eventGalleryText);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const trigger = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (openIndex === null) return;
    trigger.current = document.activeElement as HTMLElement | null;
    closeButton.current?.focus();
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenIndex(null);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
      trigger.current?.focus();
    };
  }, [openIndex]);

  if (images.length === 0) return null;

  return (
    <div>
      <div className={styles.grid}>
        {images.map((image, index) => (
          <button className={styles.thumbnail} type="button" key={image.id} onClick={() => setOpenIndex(index)}>
            <img src={apiAssetUrl(image.image_path)} alt="" loading="lazy" />
          </button>
        ))}
      </div>
      {openIndex !== null && images[openIndex] && (
        <div className={styles.lightbox} role="dialog" aria-modal="true" aria-label={text.gallery} onClick={() => setOpenIndex(null)}>
          <button
            className={styles.close}
            type="button"
            ref={closeButton}
            aria-label={text.close}
            onClick={() => setOpenIndex(null)}
          >
            ×
          </button>
          <img src={apiAssetUrl(images[openIndex].image_path)} alt="" onClick={(event) => event.stopPropagation()} />
        </div>
      )}
    </div>
  );
}
