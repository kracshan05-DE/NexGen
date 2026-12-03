"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { WorkItem } from "@/content/work";
import { Icon } from "./Icon";
import styles from "./Work.module.css";

/**
 * Photo grid with a full-screen viewer.
 *
 * Each photo is a real link to the full-size image, so it still works with
 * JavaScript off. With JavaScript, the link opens a native <dialog> instead,
 * which gives focus trapping, Escape to close and a backdrop for free.
 */
export function WorkGallery({ items }: { items: WorkItem[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const touchStartX = useRef<number | null>(null);
  const [index, setIndex] = useState<number | null>(null);

  const open = (next: number, trigger: HTMLElement) => {
    triggerRef.current = trigger;
    setIndex(next);
    dialogRef.current?.showModal();
  };

  const close = () => dialogRef.current?.close();

  const count = items.length;
  const step = (delta: number) =>
    setIndex((current) => (current === null ? current : (current + delta + count) % count));

  // Arrow keys move between photos while the viewer is open.
  const isOpen = index !== null;
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => {
      const delta = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
      if (delta) setIndex((current) => (current === null ? current : (current + delta + count) % count));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, count]);

  const current = index === null ? null : items[index];

  return (
    <>
      <ul className={styles.grid}>
        {items.map((item, i) => (
          <li key={item.title} className={styles.item}>
            <a
              href={item.image.src}
              className={styles.tile}
              onClick={(event) => {
                // Let modified clicks (new tab, etc.) behave like normal links.
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
                event.preventDefault();
                open(i, event.currentTarget);
              }}
            >
              <Image
                src={item.image}
                alt={item.alt}
                fill
                sizes={
                  i === 0
                    ? "(max-width: 760px) 100vw, 600px"
                    : "(max-width: 760px) 50vw, 300px"
                }
                placeholder="blur"
              />
              <span className={styles.overlay}>
                <span className={styles.tileTag}>{item.tag}</span>
                <span className={styles.tileTitle}>{item.title}</span>
                <span className={styles.tileCaption}>{item.caption}</span>
              </span>
              <span className={styles.zoom} aria-hidden="true">
                <Icon name="expand" strokeWidth={1.8} />
              </span>
              <span className="sr-only">(opens a larger view)</span>
            </a>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        className={styles.viewer}
        aria-label="Project photo viewer"
        onClose={() => {
          setIndex(null);
          triggerRef.current?.focus();
        }}
        // A click on the backdrop lands on the <dialog> element itself.
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        onTouchStart={(event) => {
          touchStartX.current = event.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(event) => {
          const start = touchStartX.current;
          const end = event.changedTouches[0]?.clientX;
          touchStartX.current = null;
          if (start === null || end === undefined) return;
          const distance = end - start;
          if (Math.abs(distance) > 50) step(distance < 0 ? 1 : -1);
        }}
      >
        {current && index !== null && (
          <figure className={styles.viewerFigure}>
            <div className={styles.viewerImage}>
              <Image
                key={current.image.src}
                src={current.image}
                alt={current.alt}
                sizes="(max-width: 900px) 100vw, 80vw"
                placeholder="blur"
              />
            </div>
            <figcaption className={styles.viewerCaption}>
              <span className={styles.tileTag}>{current.tag}</span>
              <strong>{current.title}</strong>
              <span>{current.caption}</span>
              <span className={styles.counter} aria-live="polite">
                {index + 1} / {items.length}
              </span>
            </figcaption>
          </figure>
        )}
        <button
          type="button"
          className={`${styles.viewerButton} ${styles.viewerClose}`}
          onClick={close}
          aria-label="Close"
        >
          <Icon name="close" strokeWidth={2} />
        </button>
        <button
          type="button"
          className={`${styles.viewerButton} ${styles.viewerPrev}`}
          onClick={() => step(-1)}
          aria-label="Previous photo"
        >
          <Icon name="chevronLeft" strokeWidth={2} />
        </button>
        <button
          type="button"
          className={`${styles.viewerButton} ${styles.viewerNext}`}
          onClick={() => step(1)}
          aria-label="Next photo"
        >
          <Icon name="chevronRight" strokeWidth={2} />
        </button>
      </dialog>
    </>
  );
}
