"use client";

import { forwardRef, useImperativeHandle, useMemo, useRef, useState } from "react";
import { Popover } from "@/components/ui/Popover";
import { ModelPickerContent } from "./ModelPickerContent";
import { ModelSheet } from "./ModelSheet";
import { useIsMobileViewport } from "@/hooks/useIsMobileViewport";
import type { AIModel } from "@/lib/types";
import styles from "./ModelSelector.module.css";

type Props = {
  models: AIModel[];
  selectedModelId: string | null;
  onSelect: (modelId: string) => void;
  loading?: boolean;
  error?: string | null;
  disabled?: boolean;
  onRetryLoad?: () => void;
};

export type ModelSelectorHandle = {
  open: () => void;
};

/**
 * Composer-embedded model selector (design.md §6). Lives in the composer toolbar,
 * not the header. Desktop: opens a popover anchored upward from the trigger.
 * Mobile (<768px): opens a bottom sheet instead, since a popover anchored to a
 * bottom toolbar has nowhere good to render on a small screen.
 *
 * Exposes an imperative `open()` so an error card's "Change model" action (see
 * Message.tsx / design.md §7c) can open this picker from outside the composer.
 */
export const ModelSelector = forwardRef<ModelSelectorHandle, Props>(function ModelSelector(
  { models, selectedModelId, onSelect, loading, error, disabled, onRetryLoad },
  ref
) {
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLButtonElement>(null);
  const isMobile = useIsMobileViewport();

  useImperativeHandle(ref, () => ({
    open: () => setOpen(true),
  }));

  const selected = useMemo(
    () => models.find((m) => m.id === selectedModelId) ?? null,
    [models, selectedModelId]
  );

  function handleSelect(modelId: string) {
    onSelect(modelId);
    setOpen(false);
  }

  return (
    <div className={styles.wrapper}>
      <button
        ref={anchorRef}
        type="button"
        className={styles.trigger}
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="dialog"
        aria-expanded={open}
        disabled={disabled}
        title={selected ? `${selected.name} · ${selected.providerLabel}` : undefined}
      >
        <span className={styles.glyph} aria-hidden>
          ✦
        </span>
        <span className={styles.triggerName}>
          {selected ? selected.name : loading ? "Loading models…" : "Select a model"}
        </span>
        <span className={styles.chevron} aria-hidden>
          ⌄
        </span>
      </button>

      {!isMobile && (
        <Popover
          open={open}
          onClose={() => setOpen(false)}
          anchorRef={anchorRef}
          placement="top"
        >
          <ModelPickerContent
            models={models}
            selectedModelId={selectedModelId}
            onSelect={handleSelect}
            loading={loading}
            error={error}
            onRetryLoad={onRetryLoad}
          />
        </Popover>
      )}

      {isMobile && (
        <ModelSheet
          open={open}
          onClose={() => setOpen(false)}
          models={models}
          selectedModelId={selectedModelId}
          onSelect={handleSelect}
          loading={loading}
          error={error}
          onRetryLoad={onRetryLoad}
        />
      )}
    </div>
  );
});
