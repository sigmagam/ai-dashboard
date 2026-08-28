"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { ModelSelector, type ModelSelectorHandle } from "@/components/model-selector/ModelSelector";
import { useMicroParallax } from "@/hooks/useMicroParallax";
import type { AIModel } from "@/lib/types";
import styles from "./Composer.module.css";

type Props = {
  onSend: (text: string) => void;
  onStop: () => void;
  isStreaming: boolean;
  enterToSend: boolean;
  disabled?: boolean;
  supportsVision?: boolean;
  prefill?: string;
  models: AIModel[];
  selectedModelId: string | null;
  onSelectModel: (modelId: string) => void;
  modelsLoading?: boolean;
  modelsError?: string | null;
  onRetryModels?: () => void;
};

export type ComposerHandle = {
  openModelPicker: () => void;
};

export const Composer = forwardRef<ComposerHandle, Props>(function Composer(
  {
    onSend,
    onStop,
    isStreaming,
    enterToSend,
    disabled,
    supportsVision,
    prefill,
    models,
    selectedModelId,
    onSelectModel,
    modelsLoading,
    modelsError,
    onRetryModels,
  },
  ref
) {
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const containerRef = useMicroParallax<HTMLDivElement>();
  const modelSelectorRef = useRef<ModelSelectorHandle>(null);

  useImperativeHandle(ref, () => ({
    openModelPicker: () => modelSelectorRef.current?.open(),
  }));

  useEffect(() => {
    if (prefill !== undefined) {
      setValue(prefill);
      textareaRef.current?.focus();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefill]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 220) + "px";
  }, [value]);

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key !== "Enter") return;
    if (e.shiftKey) return; // newline
    if (!enterToSend) return;
    e.preventDefault();
    submit();
  }

  function submit() {
    if (!value.trim() || disabled || isStreaming) return;
    onSend(value);
    setValue("");
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.container} ref={containerRef}>
        <textarea
          ref={textareaRef}
          className={styles.textarea}
          value={value}
          placeholder="Message Nexa…"
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          rows={1}
        />

        <div className={styles.toolbar}>
          <div className={styles.toolbarLeft}>
            <ModelSelector
              ref={modelSelectorRef}
              models={models}
              selectedModelId={selectedModelId}
              onSelect={onSelectModel}
              loading={modelsLoading}
              error={modelsError}
              onRetryLoad={onRetryModels}
            />

            {supportsVision && (
              <button
                type="button"
                className={styles.iconButton}
                title="Attach image"
                aria-label="Attach image"
                disabled={disabled}
              >
                <PaperclipIcon />
              </button>
            )}
          </div>

          {isStreaming ? (
            <button
              type="button"
              className={styles.stopButton}
              onClick={onStop}
              aria-label="Stop generation"
              title="Stop generation"
            >
              <StopIcon />
            </button>
          ) : (
            <button
              type="button"
              className={styles.sendButton}
              onClick={submit}
              disabled={disabled || !value.trim()}
              aria-label="Send message"
              title="Send message"
            >
              <SendIcon />
            </button>
          )}
        </div>
      </div>
      <div className={styles.hint}>
        {enterToSend ? "Enter to send · Shift+Enter for newline" : "Shift+Enter or the send button to send"}
      </div>
    </div>
  );
});

function SendIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path d="M2 8h11M8 3l5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function StopIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
      <rect x="1" y="1" width="10" height="10" rx="1.5" fill="currentColor" />
    </svg>
  );
}

function PaperclipIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M10.5 4.5l-5 5a2 2 0 002.8 2.8l5-5a3.5 3.5 0 00-5-5l-5 5a5 5 0 007 7l4.5-4.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
