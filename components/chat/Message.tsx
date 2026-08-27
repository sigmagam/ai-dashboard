"use client";

import { MarkdownRenderer } from "@/components/markdown/MarkdownRenderer";
import type { AIModel, Message as MessageType } from "@/lib/types";
import styles from "./Message.module.css";

type Props = {
  message: MessageType;
  model?: AIModel | null;
};

export function Message({ message, model }: Props) {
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
        <div className={styles.error}>{message.error}</div>
      )}
    </div>
  );
}
