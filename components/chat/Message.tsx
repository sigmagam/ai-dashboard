"use client";

import { MarkdownRenderer } from "@/components/markdown/MarkdownRenderer";
import type { AIModel, Message as MessageType } from "@/lib/types";
import styles from "./Message.module.css";

type Props = {
  message: MessageType;
  model?: AIModel | null;
  onRetry?: (messageId: string) => void;
  onChangeModel?: () => void;
};

export function Message({ message, model, onRetry, onChangeModel }: Props) {
  if (message.role === "user") {
    return (
      <div className={styles.userRow}>
        <div className={styles.userBubble}>{message.content}</div>
      </div>
    );
  }

  return (
    <div className={styles.assistantRow}>
      <div className={styles.label}>
        Assistant{model ? ` · ${model.name}` : message.model ? ` · ${message.model}` : ""}
      </div>

      {message.status === "pending" && (
        <div className={styles.thinking}>
          <span className={styles.dot} />
        </div>
      )}

      {message.content && (
        <div className={styles.content}>
          <MarkdownRenderer content={message.content} />
          {message.status === "streaming" && <span className={styles.cursor} />}
        </div>
      )}

      {message.status === "error" && (
        <div className={styles.errorCard}>
          <div className={styles.errorTitle}>Generation failed</div>
          <div className={styles.errorText}>{message.error}</div>
          <div className={styles.errorActions}>
            <button
              type="button"
              className={styles.errorButton}
              onClick={() => onRetry?.(message.id)}
            >
              Retry
            </button>
            <button
              type="button"
              className={styles.errorButtonSecondary}
              onClick={() => onChangeModel?.()}
            >
              Change model
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
