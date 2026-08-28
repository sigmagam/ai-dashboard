"use client";

import { useEffect, useRef } from "react";
import { Message } from "./Message";
import { EmptyState } from "./EmptyState";
import type { AIModel, Message as MessageType } from "@/lib/types";
import styles from "./MessageList.module.css";

type Props = {
  messages: MessageType[];
  currentModel: AIModel | null;
  onPickStarter: (prompt: string) => void;
  onRetry?: (messageId: string) => void;
  onChangeModel?: () => void;
};

export function MessageList({ messages, currentModel, onPickStarter, onRetry, onChangeModel }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length, messages[messages.length - 1]?.content]);

  if (messages.length === 0) {
    return (
      <div className={styles.scrollArea}>
        <EmptyState
          onPick={onPickStarter}
          modelSupportsVision={currentModel?.capabilities.vision}
        />
      </div>
    );
  }

  return (
    <div className={styles.scrollArea}>
      <div className={styles.column}>
        {messages.map((m) => (
          <Message
            key={m.id}
            message={m}
            model={currentModel}
            onRetry={onRetry}
            onChangeModel={onChangeModel}
          />
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
