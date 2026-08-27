"use client";

import { ReactNode, useEffect, useRef } from "react";
import styles from "./Popover.module.css";

type Props = {
  open: boolean;
  onClose: () => void;
  anchorRef: React.RefObject<HTMLElement>;
  children: ReactNode;
  width?: number;
  /** "bottom" (default) opens below the anchor; "top" opens above it - used when the
   * anchor sits near the bottom of the viewport (e.g. the composer's model trigger). */
  placement?: "top" | "bottom";
};

export function Popover({
  open,
  onClose,
  anchorRef,
  children,
  width = 380,
  placement = "bottom",
}: Props) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function handleClick(e: MouseEvent) {
      const target = e.target as Node;
      if (
        panelRef.current &&
        !panelRef.current.contains(target) &&
        anchorRef.current &&
        !anchorRef.current.contains(target)
      ) {
        onClose();
      }
    }

    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }

    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open, onClose, anchorRef]);

  if (!open) return null;

  return (
    <div
      ref={panelRef}
      className={[styles.panel, placement === "top" && styles.panelTop]
        .filter(Boolean)
        .join(" ")}
      style={{ width }}
      role="dialog"
    >
      {children}
    </div>
  );
}
