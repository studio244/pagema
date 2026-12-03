import { useEffect, useRef, useState } from "react";

/** Pixels per second. */
const SPEED = 35;

/**
 * Slow, endless horizontal scroll for a card track. It stops while the pointer is over the
 * cards, during touch and keyboard focus. When `looped` turns true, render the items a
 * second time after the originals so the track can wrap without a visible jump.
 * Nothing moves when the visitor asks for reduced motion.
 */
export function useAutoScroll<T extends HTMLElement>(count: number) {
  const ref = useRef<T>(null);
  const holdUntil = useRef(0);
  const [looped, setLooped] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const sync = () => setLooped(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || !looped) return;
    const sign = getComputedStyle(el).direction === "rtl" ? -1 : 1;
    let hovered = false;
    let touching = false;
    let position = el.scrollLeft * sign;
    let last = performance.now();
    let frame = 0;

    // Scroll snapping would pull the track back after every small step.
    el.style.scrollSnapType = "none";

    const tick = (now: number) => {
      const elapsed = Math.min(now - last, 50) / 1000;
      last = now;
      const paused =
        hovered || touching || now < holdUntil.current || !!el.querySelector(":focus-visible");
      if (paused) {
        // Follow manual scrolling so the motion resumes from where the visitor left it.
        position = el.scrollLeft * sign;
      } else {
        const loop = loopWidth(el, count);
        position += SPEED * elapsed;
        if (loop && position >= loop) position -= loop;
        el.scrollLeft = position * sign;
      }
      frame = requestAnimationFrame(tick);
    };

    const enter = (event: PointerEvent) => {
      if (event.pointerType === "mouse") hovered = true;
    };
    const leave = () => {
      hovered = false;
    };
    const touchStart = () => {
      touching = true;
    };
    const touchEnd = () => {
      touching = false;
      holdUntil.current = performance.now() + 2000;
    };

    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("touchstart", touchStart, { passive: true });
    el.addEventListener("touchend", touchEnd);
    el.addEventListener("touchcancel", touchEnd);
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      el.style.scrollSnapType = "";
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("touchstart", touchStart);
      el.removeEventListener("touchend", touchEnd);
      el.removeEventListener("touchcancel", touchEnd);
    };
  }, [count, looped]);

  /** Moves one card back (-1) or forward (1), then lets the automatic scroll carry on. */
  const move = (step: number) => {
    const el = ref.current;
    const first = el?.firstElementChild as HTMLElement | null | undefined;
    if (!el || !first) return;
    const sign = getComputedStyle(el).direction === "rtl" ? -1 : 1;
    const width = first.offsetWidth + 16;
    const loop = looped ? loopWidth(el, count) : 0;
    if (loop) {
      // Jump to the identical spot in the other copy when there is no room left to move.
      const position = el.scrollLeft * sign;
      if (step < 0 && position < width) el.scrollLeft = (position + loop) * sign;
      else if (step > 0 && position >= loop) el.scrollLeft = (position - loop) * sign;
    }
    holdUntil.current = performance.now() + 1200;
    el.scrollBy({ left: step * width * sign, behavior: "smooth" });
  };

  return { ref, looped, move };
}

/** Distance between the first card and its copy. */
function loopWidth(el: HTMLElement, count: number) {
  const first = el.children[0] as HTMLElement | undefined;
  const copy = el.children[count] as HTMLElement | undefined;
  return first && copy ? Math.abs(copy.offsetLeft - first.offsetLeft) : 0;
}
