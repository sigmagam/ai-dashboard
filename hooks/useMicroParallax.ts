"use client";

import { useEffect, useRef } from "react";

/**
 * Optional micro-parallax (design.md §1c). Tracks pointer position within an
 * element and writes it to --px/--py CSS custom properties so a radial-gradient
 * highlight can subtly follow the cursor. Never touches React state, never
 * triggers a re-render - this is a direct DOM write, rAF-throttled.
 *
 * Disabled automatically on touch/coarse-pointer devices and under
 * prefers-reduced-motion, per design.md §1c's hard requirements.
 */
export function useMicroParallax<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarsePointer = window.matchMedia("(hover: none)").matches;
    const isMobileViewport = window.matchMedia("(max-width: 768px)").matches;

    if (reduceMotion || coarsePointer || isMobileViewport) {
      return; // Effect stays fully off - CSS defaults (--px: 50%, --py: 0%) apply.
    }

    let raf: number | null = null;
    let pendingX = 50;
    let pendingY = 0;

    function handlePointerMove(e: PointerEvent) {
      if (!el) return;
      const rect = el.getBoundingClientRect();
      pendingX = ((e.clientX - rect.left) / rect.width) * 100;
      pendingY = ((e.clientY - rect.top) / rect.height) * 100;

      if (raf !== null) return;
      raf = requestAnimationFrame(() => {
        el.style.setProperty("--px", `${pendingX}%`);
        el.style.setProperty("--py", `${pendingY}%`);
        raf = null;
      });
    }

    function handlePointerLeave() {
      if (!el) return;
      el.style.setProperty("--px", "50%");
      el.style.setProperty("--py", "0%");
    }

    el.addEventListener("pointermove", handlePointerMove, { passive: true });
    el.addEventListener("pointerleave", handlePointerLeave, { passive: true });

    return () => {
      el.removeEventListener("pointermove", handlePointerMove);
      el.removeEventListener("pointerleave", handlePointerLeave);
      if (raf !== null) cancelAnimationFrame(raf);
    };
  }, []);

  return ref;
}
