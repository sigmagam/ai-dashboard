# PRD — Nexa (Unified Multi-Provider AI Workspace)

## 1. Product Name
**Nexa** — "the nexus point where you choose the model, not the platform."

Tagline: *One workspace. Every model.*

## 2. Problem
People juggle multiple AI provider dashboards (OpenAI, Google, xAI, Mistral, etc.) with
different UIs, different auth, different quirks. This product unifies them behind a
single OpenAI-compatible gateway the owner controls, and gives end users one clean
place to pick a model and chat.

## 3. Target User
- Power users who want to compare/switch between many models without leaving one UI.
- The gateway owner's customers/team who consume the owner's aggregated model access.

## 4. Core User Stories
1. As a user, I open the app and immediately see a model picker with real, live models
   grouped by provider — not a hardcoded list.
2. As a user, I pick a model, type a message, and get a streamed response.
3. As a user, I can start a new chat, rename it, delete it, search past chats.
4. As a user, if a model fails, I see a clear error and can retry or switch models —
   nothing silently changes underneath me.
5. As a user, I can see what a model *can* do (vision, search, tools, reasoning) before
   relying on that capability.
6. As a user on my phone, the experience is just as usable as on desktop.

## 5. Functional Scope (MVP)
- Dynamic model discovery via `GET /v1/models`.
- Provider normalization/grouping derived from model ID prefix + metadata.
- Command-menu style model selector (search, filter by provider, filter by capability).
- Chat via `POST /v1/chat/completions` with `stream: true`, SSE parsing.
- Stop generation (AbortController).
- Conversation persistence (localStorage for MVP; structured so a DB can replace it).
- Sidebar: new chat, history list, search, settings entry.
- Markdown rendering incl. fenced code blocks with copy + language label.
- Capability-gated UI (e.g., attach-image only for vision models).
- Settings: theme, enter-to-send toggle, default model, API endpoint + connection test.
- Full error taxonomy mapped to human copy (400/401/403/404/408/429/500/502/503/504).
- Responsive layout: sidebar → drawer on mobile.

## 6. Out of Scope (MVP)
- Multi-user auth/accounts (single local user, single browser).
- Team/workspace sharing.
- Automatic model fallback (explicitly deferred per spec — transparency first).
- File/document upload pipeline beyond basic image attachment for vision models.
- Billing/usage metering UI.

## 7. Empty State (new chat, no messages)
Not a generic "How can I help you?". Show **Nexa's** starting surface:
- Short product framing line (v2: references the composer below, not a header
  selector, since the model picker now lives in the composer per §8).
- A row of action chips tied to real capability, driven by the *currently selected
  model's* capabilities where relevant:
  - "Explain a concept"
  - "Write code"
  - "Analyze a document" (only shown if the current model is vision-capable)
  - "Brainstorm ideas"
  - "Summarize text"
- Clicking a chip pre-fills the composer with a starter prompt and focuses it; it
  never auto-sends. Every chip must have a real, non-empty prompt — no decorative or
  placeholder chips ("Compare two models" was removed for this reason: it had no
  working behavior attached).

## 8. Model Selector Requirements
**(v2 update)** The trigger lives in the composer's toolbar, not the header — the
header no longer shows or references the selected model at all. This makes explicit
which model will answer the *next* message, right where that message is typed.
- Trigger: control inside the composer toolbar showing current model name + monogram/glyph.
- Opens a popover (desktop) anchored upward from the composer, or a bottom sheet
  (mobile, <768px) — never a native `<select>`.
- Sections: search input at top; provider filter chips; grouped model list.
- Each row: model display name, provider tag, context length (humanized, e.g. "1M ctx"),
  capability icons (only icons for capabilities that are `true`).
- Keyboard: arrow navigation, Enter to select, Esc to close, `/` or click to focus search.
- Selecting a model mid-conversation only affects the *next* message in that
  conversation; the conversation's `model` field updates and is visibly reflected in
  the header.

## 8a. Provider Name Normalization (v2)
Model ID prefixes must map to human-readable provider names via an extendable table
(`ag` → Antigravity, `cf` → Cloudflare, `gc` → Google, `gcli` → Grok, `nvidia` →
NVIDIA, `groq` → Groq, `openrouter` → OpenRouter, `mistral` → Mistral, `ps` →
Poolside, `siliconflow` → SiliconFlow). Unmapped prefixes still render (capitalized
fallback), never as a raw 2-3 letter code and never crash. Model display name is
humanized from the last path segment of the ID (e.g.
`siliconflow/deepseek-ai/DeepSeek-V4-Pro` → name "DeepSeek V4 Pro", provider
"SiliconFlow") — the raw ID is retained internally for the API request only.

## 9. Conversation Data Model
```ts
type Conversation = {
  id: string
  title: string
  model: string
  messages: Message[]
  createdAt: number
  updatedAt: number
}

type Message = {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  createdAt: number
  status?: 'pending' | 'streaming' | 'done' | 'error'
  error?: string
  model?: string // model that produced this assistant message
}
```

## 10. Error UX Copy (canonical strings)
| Case | Copy |
|---|---|
| Models fail to load | "Unable to load models. The AI gateway did not respond. Try again." |
| Chat completion fails generically | "Generation failed. The selected model may be temporarily unavailable. Try again or choose another model." |
| 401/403 | "Authentication problem. Check your API key in Settings." |
| 404 | "This model or endpoint isn't available right now." |
| 408 | "The request timed out. Try again." |
| 429 | "Rate limit reached. Wait a moment and try again." |
| 500/502/503/504 | "The AI gateway is having trouble. Try again shortly." |

## 11. Success Criteria
See master spec §35 — feels like "one premium AI workspace," not "a website with an
API bolted on."
