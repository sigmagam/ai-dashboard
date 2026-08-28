"use client";

import { useCallback, useRef, useState } from "react";
import { aiClient } from "@/lib/ai-client";
import { createMessage } from "@/lib/conversations";
import { GENERATION_GENERIC_ERROR, copyForStatus, ApiRequestError } from "@/lib/errors";
import type { Conversation, Message } from "@/lib/types";

type AppendMessageFn = (conversationId: string, message: Message) => void;
type UpdateMessageFn = (
  conversationId: string,
  messageId: string,
  patch: Partial<Message>
) => void;

export function useChatStream(
  appendMessage: AppendMessageFn,
  updateMessage: UpdateMessageFn
) {
  const [isStreaming, setIsStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const stop = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const runCompletion = useCallback(
    async (conversation: Conversation, assistantMessage: Message, history: Pick<Message, "role" | "content">[]) => {
      const controller = new AbortController();
      abortRef.current = controller;
      setIsStreaming(true);
      updateMessage(conversation.id, assistantMessage.id, { status: "streaming" });

      let accumulated = "";

      try {
        for await (const delta of aiClient.streamChatCompletion({
          model: conversation.model,
          messages: history,
          signal: controller.signal,
        })) {
          accumulated += delta;
          updateMessage(conversation.id, assistantMessage.id, {
            content: accumulated,
            status: "streaming",
          });
        }

        updateMessage(conversation.id, assistantMessage.id, {
          content: accumulated,
          status: "done",
        });
      } catch (err) {
        if (controller.signal.aborted) {
          updateMessage(conversation.id, assistantMessage.id, {
            content: accumulated,
            status: "done",
          });
        } else {
          const message =
            err instanceof ApiRequestError
              ? copyForStatus(err.status)
              : GENERATION_GENERIC_ERROR;
          updateMessage(conversation.id, assistantMessage.id, {
            status: "error",
            error: message,
          });
        }
      } finally {
        setIsStreaming(false);
        abortRef.current = null;
      }
    },
    [updateMessage]
  );

  const send = useCallback(
    async (conversation: Conversation, userText: string) => {
      const trimmed = userText.trim();
      if (!trimmed || isStreaming) return;

      const userMessage = createMessage("user", trimmed, { status: "done" });
      appendMessage(conversation.id, userMessage);

      const assistantMessage = createMessage("assistant", "", {
        status: "pending",
        model: conversation.model,
      });
      appendMessage(conversation.id, assistantMessage);

      const history = [...conversation.messages, userMessage].map((m) => ({
        role: m.role,
        content: m.content,
      }));

      await runCompletion(conversation, assistantMessage, history);
    },
    [appendMessage, isStreaming, runCompletion]
  );

  /**
   * Retry (design.md §7c): re-sends the same conversation history up to (and
   * including) the last user message, replacing the failed assistant message
   * in place rather than appending a duplicate user turn.
   */
  const retry = useCallback(
    async (conversation: Conversation, failedAssistantId: string) => {
      if (isStreaming) return;

      const failedIndex = conversation.messages.findIndex((m) => m.id === failedAssistantId);
      if (failedIndex === -1) return;

      const historyMessages = conversation.messages.slice(0, failedIndex);
      const history = historyMessages.map((m) => ({ role: m.role, content: m.content }));

      updateMessage(conversation.id, failedAssistantId, {
        content: "",
        status: "pending",
        error: undefined,
      });

      const assistantStub: Message = {
        ...conversation.messages[failedIndex],
        content: "",
        status: "pending",
        error: undefined,
      };

      await runCompletion(conversation, assistantStub, history);
    },
    [isStreaming, runCompletion, updateMessage]
  );

  return { send, stop, retry, isStreaming };
}
