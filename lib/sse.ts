/**
 * Parses an OpenAI-style SSE stream body into a sequence of delta text chunks.
 *
 * Handles:
 * - events split across multiple network chunks
 * - multiple events arriving in a single chunk
 * - the terminal "data: [DONE]" sentinel
 * - malformed / non-JSON lines (skipped, never thrown)
 */
export async function* parseSSEStream(
  body: ReadableStream<Uint8Array>,
  signal?: AbortSignal
): AsyncGenerator<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  try {
    while (true) {
      if (signal?.aborted) {
        await reader.cancel();
        return;
      }

      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      // SSE events are separated by a blank line ("\n\n"). Keep any trailing
      // incomplete event in the buffer for the next chunk.
      const events = buffer.split("\n\n");
      buffer = events.pop() ?? "";

      for (const rawEvent of events) {
        const lines = rawEvent.split("\n");
        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith("data:")) continue;

          const data = trimmed.slice(5).trim();
          if (!data) continue;

          if (data === "[DONE]") {
            return;
          }

          const delta = safeExtractDelta(data);
          if (delta) yield delta;
        }
      }
    }

    // Flush any remaining buffered event after the stream closes.
    if (buffer.trim()) {
      const data = buffer.replace(/^data:\s*/, "").trim();
      if (data && data !== "[DONE]") {
        const delta = safeExtractDelta(data);
        if (delta) yield delta;
      }
    }
  } finally {
    try {
      reader.releaseLock();
    } catch {
      // already released - ignore
    }
  }
}

function safeExtractDelta(jsonLine: string): string | null {
  try {
    const parsed = JSON.parse(jsonLine);
    const content = parsed?.choices?.[0]?.delta?.content;
    if (typeof content === "string") return content;
    // Some gateways send full message objects instead of deltas on the last chunk.
    const messageContent = parsed?.choices?.[0]?.message?.content;
    if (typeof messageContent === "string") return messageContent;
    return null;
  } catch {
    // Malformed event - ignore rather than crash the stream.
    return null;
  }
}
