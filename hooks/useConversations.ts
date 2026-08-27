"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  createConversation,
  loadConversations,
  persistConversations,
  titleFromFirstMessage,
} from "@/lib/conversations";
import type { Conversation, Message } from "@/lib/types";

export function useConversations(defaultModel: string) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate from storage once on mount (client-only, avoids SSR/client mismatch).
  useEffect(() => {
    const existing = loadConversations();
    setConversations(existing);
    setActiveId(existing[0]?.id ?? null);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    persistConversations(conversations);
  }, [conversations, hydrated]);

  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === activeId) ?? null,
    [conversations, activeId]
  );

  const newChat = useCallback(
    (model?: string) => {
      const conv = createConversation(model || defaultModel);
      setConversations((prev) => [conv, ...prev]);
      setActiveId(conv.id);
      return conv;
    },
    [defaultModel]
  );

  const selectChat = useCallback((id: string) => {
    setActiveId(id);
  }, []);

  const renameChat = useCallback((id: string, title: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, title, updatedAt: Date.now() } : c))
    );
  }, []);

  const deleteChat = useCallback(
    (id: string) => {
      setConversations((prev) => prev.filter((c) => c.id !== id));
      setActiveId((current) => {
        if (current !== id) return current;
        const remaining = conversations.filter((c) => c.id !== id);
        return remaining[0]?.id ?? null;
      });
    },
    [conversations]
  );

  const setConversationModel = useCallback((id: string, model: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, model, updatedAt: Date.now() } : c))
    );
  }, []);

  const appendMessage = useCallback((id: string, message: Message) => {
    setConversations((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        const isFirstUserMessage =
          message.role === "user" &&
          !c.messages.some((m) => m.role === "user");
        return {
          ...c,
          messages: [...c.messages, message],
          title: isFirstUserMessage
            ? titleFromFirstMessage(message.content)
            : c.title,
          updatedAt: Date.now(),
        };
      })
    );
  }, []);

  const updateMessage = useCallback(
    (convId: string, messageId: string, patch: Partial<Message>) => {
      setConversations((prev) =>
        prev.map((c) => {
          if (c.id !== convId) return c;
          return {
            ...c,
            messages: c.messages.map((m) =>
              m.id === messageId ? { ...m, ...patch } : m
            ),
            updatedAt: Date.now(),
          };
        })
      );
    },
    []
  );

  return {
    conversations,
    activeConversation,
    activeId,
    hydrated,
    newChat,
    selectChat,
    renameChat,
    deleteChat,
    setConversationModel,
    appendMessage,
    updateMessage,
  };
}
