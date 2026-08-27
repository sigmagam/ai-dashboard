import { ApiRequestError } from "./errors";
import { normalizeModelList } from "./models";
import { parseSSEStream } from "./sse";
import type { AIModel, Message } from "./types";

export type ChatCompletionParams = {
  model: string;
  messages: Pick<Message, "role" | "content">[];
  signal?: AbortSignal;
};

/**
 * Centralized client for talking to Nexa's own API routes, which in turn proxy
 * the configured OpenAI-compatible gateway server-side. Components must never
 * call fetch() directly for model/chat data - always go through this class.
 */
export class AIClient {
  /** Fetch and normalize the live model catalog. Throws ApiRequestError on failure. */
  async listModels(): Promise<AIModel[]> {
    const res = await fetch("/api/models", { method: "GET" });

    if (!res.ok) {
      throw new ApiRequestError(res.status);
    }

    let payload: unknown;
    try {
      payload = await res.json();
    } catch {
      throw new ApiRequestError(502, "The gateway returned an invalid response.");
    }

    return normalizeModelList(payload);
  }

  /** Non-streaming chat completion (used only as a fallback if streaming is disabled). */
  async createChatCompletion(params: ChatCompletionParams): Promise<string> {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: params.model,
        messages: params.messages,
        stream: false,
      }),
      signal: params.signal,
    });

    if (!res.ok) {
      throw new ApiRequestError(res.status);
    }

    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content;
    return typeof content === "string" ? content : "";
  }

  /** Streaming chat completion. Yields text deltas as they arrive. */
  async *streamChatCompletion(
    params: ChatCompletionParams
  ): AsyncGenerator<string> {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: params.model,
        messages: params.messages,
        stream: true,
      }),
      signal: params.signal,
    });

    if (!res.ok || !res.body) {
      throw new ApiRequestError(res.status || 502);
    }

    for await (const chunk of parseSSEStream(res.body, params.signal)) {
      yield chunk;
    }
  }

  /** Lightweight health check for Settings > API connection status. */
  async testConnection(): Promise<boolean> {
    try {
      const res = await fetch("/api/models", { method: "GET" });
      return res.ok;
    } catch {
      return false;
    }
  }
}

export const aiClient = new AIClient();
