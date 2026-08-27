import { debounce, storage } from "./storage";
import type { Conversation, Message } from "./types";

const CONVERSATIONS_KEY = "nexa:conversations";
const SETTINGS_KEY = "nexa:settings";

export type Settings = {
  theme: "light" | "dark" | "system";
  enterToSend: boolean;
  defaultModel?: string;
  apiBaseUrlOverride?: string; // display/testing only - actual calls always go via server route
};

const DEFAULT_SETTINGS: Settings = {
  theme: "system",
  enterToSend: true,
};

export function loadSettings(): Settings {
  return { ...DEFAULT_SETTINGS, ...(storage.get<Settings>(SETTINGS_KEY) ?? {}) };
}

export function saveSettings(settings: Settings): void {
  storage.set(SETTINGS_KEY, settings);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("nexa:settings-changed"));
  }
}

export function loadConversations(): Conversation[] {
  const list = storage.get<Conversation[]>(CONVERSATIONS_KEY);
  if (!Array.isArray(list)) return [];
  return list.sort((a, b) => b.updatedAt - a.updatedAt);
}

const persist = debounce((conversations: Conversation[]) => {
  storage.set(CONVERSATIONS_KEY, conversations);
}, 300);

export function persistConversations(conversations: Conversation[]): void {
  persist(conversations);
}

export function createConversation(model: string): Conversation {
  const now = Date.now();
  return {
    id: crypto.randomUUID(),
    title: "New chat",
    model,
    messages: [],
    createdAt: now,
    updatedAt: now,
  };
}

export function createMessage(
  role: Message["role"],
  content: string,
  extra?: Partial<Message>
): Message {
  return {
    id: crypto.randomUUID(),
    role,
    content,
    createdAt: Date.now(),
    ...extra,
  };
}

/** Derive a short title from the first user message, once available. */
export function titleFromFirstMessage(content: string): string {
  const trimmed = content.trim().replace(/\s+/g, " ");
  if (trimmed.length <= 48) return trimmed || "New chat";
  return trimmed.slice(0, 45).trimEnd() + "…";
}
