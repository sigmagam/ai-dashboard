import { deriveProvider, monogramFor } from "./providers";
import type {
  AIModel,
  ModelCapabilities,
  RawModel,
  RawModelListResponse,
} from "./types";

/**
 * Turn a display-friendly name out of a raw model id.
 * "siliconflow/deepseek-ai/DeepSeek-V4-Pro" -> "DeepSeek V4 Pro"
 * "gc/gemini-3.1-pro-preview" -> "Gemini 3.1 Pro Preview"
 */
function humanizeModelName(id: string): string {
  const parts = id.split("/").filter(Boolean);
  const last = parts[parts.length - 1] || id;
  return last
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

function normalizeCapabilities(raw?: RawModel["capabilities"]): ModelCapabilities {
  if (!raw || typeof raw !== "object") return {};
  return {
    vision: !!raw.vision,
    search: !!raw.search,
    tools: !!raw.tools,
    reasoning: !!raw.reasoning,
    audioInput: !!raw.audio_input,
    videoInput: !!raw.video_input,
    imageOutput: !!raw.image_output,
  };
}

/** Normalize a single raw model entry. Never throws - unknown/missing fields degrade gracefully. */
export function normalizeModel(raw: RawModel): AIModel | null {
  const id = typeof raw?.id === "string" ? raw.id.trim() : "";
  if (!id) return null; // an entry with no usable id is not a selectable model

  const { provider, providerLabel } = deriveProvider(id, raw.owned_by);

  return {
    id,
    name: humanizeModelName(id),
    provider,
    providerLabel,
    monogram: monogramFor(providerLabel),
    capabilities: normalizeCapabilities(raw.capabilities),
    contextLength:
      typeof raw.context_length === "number" ? raw.context_length : undefined,
    maxCompletionTokens:
      typeof raw.max_completion_tokens === "number"
        ? raw.max_completion_tokens
        : undefined,
  };
}

/** Normalize a full /v1/models response. Tolerates missing/invalid shapes. */
export function normalizeModelList(payload: unknown): AIModel[] {
  if (!payload || typeof payload !== "object") return [];
  const data = (payload as RawModelListResponse).data;
  if (!Array.isArray(data)) return [];

  const seen = new Set<string>();
  const result: AIModel[] = [];

  for (const entry of data) {
    if (!entry || typeof entry !== "object") continue;
    const model = normalizeModel(entry as RawModel);
    if (!model) continue;
    if (seen.has(model.id)) continue; // guard against duplicate ids from the gateway
    seen.add(model.id);
    result.push(model);
  }

  return result;
}

/** Humanize a raw context length number, e.g. 1048576 -> "1M ctx". */
export function humanizeContextLength(n?: number): string | undefined {
  if (!n || n <= 0) return undefined;
  if (n >= 1_000_000) {
    const m = n / 1_000_000;
    return `${trimTrailingZero(m)}M ctx`;
  }
  if (n >= 1_000) {
    const k = n / 1_000;
    return `${trimTrailingZero(k)}K ctx`;
  }
  return `${n} ctx`;
}

function trimTrailingZero(n: number): string {
  return n % 1 === 0 ? n.toFixed(0) : n.toFixed(1);
}

/** Group a flat model list by provider, preserving first-seen provider order. */
export function groupByProvider(models: AIModel[]): Map<string, AIModel[]> {
  const groups = new Map<string, AIModel[]>();
  for (const m of models) {
    const list = groups.get(m.provider);
    if (list) {
      list.push(m);
    } else {
      groups.set(m.provider, [m]);
    }
  }
  return groups;
}
