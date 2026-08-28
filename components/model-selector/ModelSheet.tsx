"use client";

import { useEffect } from "react";
import { ModelPickerContent } from "./ModelPickerContent";
import type { AIModel } from "@/lib/types";
import styles from "./ModelSheet.module.css";

type Props = {
  open: boolean;
  onClose: () => void;
  models: AIModel[];
  selectedModelId: string | null;
  onSelect: (modelId: string) => void;
  loading?: boolean;
  error?: string | null;
  onRetryLoad?: () => void;
};

/** Mobile (<768px) presentation of the model picker - a bottom sheet, not a popover. */
export function ModelSheet({
  open,
  onClose,
  models,
  selectedModelId,
  onSelect,
  loading,
  error,
  onRetryLoad,
}: Props) {
  useEffect(() => {
    if (!open) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKey);
    // Prevent background scroll while the sheet is open.
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className={styles.scrim} onClick={onClose}>
      <div
        className={styles.sheet}
        role="dialog"
        aria-modal="true"
        aria-label="Choose a model"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.handle} />
        <ModelPickerContent
          models={models}
          selectedModelId={selectedModelId}
          onSelect={(id) => {
            onSelect(id);
            onClose();
          }}
          loading={loading}
          error={error}
          autoFocusSearch={false}
          onRetryLoad={onRetryLoad}
        />
      </div>
    </div>
  );
}
