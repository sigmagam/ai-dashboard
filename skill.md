# skill.md — Implementation Rules for Nexa

## 1. Stack Decision
- **Next.js 14 (App Router)** + TypeScript. Rationale: needs a server-side API route
  to keep the gateway API key off the client (per master spec §13/§25), needs SSE
  streaming pass-through, and needs to be Vercel-deployable per §27.
- Styling: plain CSS with CSS variables (design.md tokens) — no Tailwind, no
  component-kit, to keep full control over the anti-slop visual rules. A single
  `globals.css` + CSS Modules per component.
- No component library (shadcn/MUI/etc.) — hand-built primitives per design.md, since
  library defaults are exactly the "generic AI SaaS" look this project must avoid.
- State: React context + hooks. No Redux/Zustand needed at this scope.
- Markdown: `react-markdown` + `remark-gfm` (tables, strikethrough) +
  `rehype-highlight` or `shiki` for code highlighting. Sanitize by NOT enabling raw
  HTML passthrough (`rehype-raw` is intentionally NOT used) — this is the XSS
  mitigation required by §25.
- Persistence (MVP): `localStorage`, wrapped behind a small storage interface so it
  can be swapped for a real DB later without touching components.

## 2. Folder Structure
```
/app
  /api
    /models/route.ts          → proxies GET {AI_API_BASE_URL}/models
    /chat/route.ts            → proxies POST {AI_API_BASE_URL}/chat/completions (stream passthrough)
  /(app)
    layout.tsx
    page.tsx                  → main dashboard shell
  /settings
    page.tsx
  globals.css
/components
  /sidebar
  /model-selector            → v2: rendered inside Composer, not the header.
    ModelSelector.tsx         desktop popover + mobile bottom sheet, same data/logic
    ModelSheet.tsx            mobile bottom-sheet presentation, shares list rendering
  /chat
    MessageList.tsx
    Message.tsx
    Composer.tsx              now hosts ModelSelector's trigger in its toolbar row
    EmptyState.tsx             quick-action chips now write into composer draft state
  /markdown
    MarkdownRenderer.tsx
    CodeBlock.tsx
  /ui                          → tiny primitives: Button, Popover, Input, Chip
/lib
  ai-client.ts                 → AIClient class (listModels, createChatCompletion, streamChatCompletion)
  models.ts                    → normalization layer (raw API model -> AIModel)
  providers.ts                 → provider-name derivation + monogram helper
  conversations.ts             → Conversation CRUD over storage
  storage.ts                   → localStorage wrapper interface
  sse.ts                       → robust SSE stream parser (buffer + split on \n\n)
  errors.ts                    → HTTP status -> user-facing copy map (from prd.md §10)
  types.ts                     → AIModel, Conversation, Message, Capabilities
/hooks
  useModels.ts
  useConversation.ts
  useChatStream.ts
.env.example
```

## 3. Non-Negotiable Technical Rules
1. **Never** call the AI gateway directly from client components — always through
   `/app/api/*` route handlers, which attach `AI_API_KEY` server-side.
2. **Never** hardcode a static model list as the source of truth. `useModels` always
   hits `/api/models` on mount; a hardcoded array may exist only as a typed fallback
   for local dev shown clearly behind an `if (!res.ok)` branch, and must visually
   surface a "using cached/offline model list" notice — never presented as live data.
3. All fetches for models/chat go through `lib/ai-client.ts` — no scattered `fetch()`
   in components.
4. SSE parsing must buffer partial chunks (`TextDecoder` + carry-over buffer split on
   `\n\n`), tolerate multiple events per chunk, ignore malformed lines instead of
   throwing, and stop cleanly on `data: [DONE]`.
5. Every network call in chat streaming is wired to an `AbortController` stored in
   the conversation's transient state so "stop generation" actually cancels the
   fetch, not just hides the UI spinner.
6. Model normalization (`lib/models.ts`) must not throw on missing fields — every
   field in `AIModel.capabilities` is optional and defaults to `undefined`/falsy.
   Provider derivation: split `id` on first `/`; if no `/`, provider = `"unknown"`;
   never crash on unexpected schema.
7. Markdown rendering never enables raw HTML injection from model output.
8. No secret ever appears in a client bundle — verify by checking that
   `AI_API_KEY` is only referenced in files under `/app/api/`.
9. TypeScript `strict: true`. No `any` in `lib/` files.
10. Conversation writes to storage are debounced (~300ms) to avoid thrashing
    localStorage on every streamed token; the in-memory React state updates
    immediately, storage is eventually-consistent.

## 4. Definition of Done for a Feature
- Loading state, empty state, and error state all implemented (not just happy path).
- Works with JS network throttling / simulated slow connection without layout shift.
- Keyboard operable.
- No console errors/warnings in dev mode.
- No design.md violations (run the anti-slop checklist).

## 5. What NOT to Build (per master spec)
- No fake/mock chat responses in the shipped code path.
- No provider-specific bespoke chat implementations — one gateway, one client.
- No automatic silent model fallback.
- No client-side-only architecture that exposes `AI_API_KEY` to the browser.
