import { useEffect, useRef } from "react";

const INTERACTIVE = "a[href], button, summary, [role='button'], label[for], select";
const TEXT_FIELDS = "input, textarea, [contenteditable='true']";

/**
 * Branded pointer for the public site: a small dot plus a trailing ring that
 * grows over links and buttons. The native cursor is never hidden, so it is an
 * enhancement only. It mounts only for fine pointers that can hover, never
 * under prefers-reduced-motion, and stays out of the way over text fields.
 * Keyboard focus styles are untouched.
 */
export function PublicCursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const dotEl = dot.current;
    const ringEl = ring.current;
    if (!fine.matches || reduce.matches || !dotEl || !ringEl) return;

    let x = -100;
    let y = -100;
    let rx = x;
    let ry = y;
    let frame = 0;
    const root = document.documentElement;

    const tick = () => {
      rx += (x - rx) * 0.18;
      ry += (y - ry) * 0.18;
      dotEl.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      ringEl.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      frame = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX;
      y = e.clientY;
      root.dataset.cursor = "on";
      const target = e.target instanceof Element ? e.target : null;
      if (target?.closest(TEXT_FIELDS)) root.dataset.cursor = "text";
      else if (target?.closest(INTERACTIVE)) root.dataset.cursor = "link";
    };
    const onLeave = () => {
      delete root.dataset.cursor;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      delete root.dataset.cursor;
    };
  }, []);

  return (
    <div aria-hidden="true" className="pc-root">
      <div ref={ring} className="pc-ring" />
      <div ref={dot} className="pc-dot" />
    </div>
  );
}
