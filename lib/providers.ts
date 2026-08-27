// Known short prefixes mapped to a nicer display label. This is a presentation-only
// convenience map - it is NOT the source of truth for what providers exist. Anything
// not in this map still works, just falls back to an uppercased version of the prefix.
const KNOWN_PROVIDER_LABELS: Record<string, string> = {
  ag: "Antigravity",
  cf: "Cloudflare",
  cloudflare: "Cloudflare",
  gc: "Google",
  gcli: "Grok",
  nvidia: "NVIDIA",
  groq: "Groq",
  openrouter: "OpenRouter",
  mistral: "Mistral",
  ps: "Poolside",
  siliconflow: "SiliconFlow",
};

/**
 * Derive a normalized provider key + display label from a raw model id.
 * Falls back gracefully for ids that don't follow the "prefix/rest" convention.
 */
export function deriveProvider(
  modelId: string,
  ownedBy?: string
): { provider: string; providerLabel: string } {
  const id = (modelId ?? "").trim();

  if (!id) {
    return { provider: "unknown", providerLabel: "Unknown" };
  }

  const slashIndex = id.indexOf("/");
  const prefix = slashIndex > 0 ? id.slice(0, slashIndex) : undefined;

  const key = (prefix || ownedBy || "unknown").toLowerCase().trim();
  const label =
    KNOWN_PROVIDER_LABELS[key] ??
    (ownedBy && !prefix ? ownedBy : undefined) ??
    capitalize(key);

  return { provider: key || "unknown", providerLabel: label || "Unknown" };
}

function capitalize(s: string): string {
  if (!s) return "Unknown";
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Single-letter monogram used in the UI instead of per-provider colors. */
export function monogramFor(providerLabel: string): string {
  const trimmed = (providerLabel || "?").trim();
  return trimmed.length > 0 ? trimmed[0].toUpperCase() : "?";
}
