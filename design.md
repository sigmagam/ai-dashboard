# design.md — Nexa Visual & UX System

## 1. Design Philosophy
Restrained, editorial, typographic — now with **functional 3D depth**: layered
surfaces, tactile controls, physically convincing shadows. Think "a well-typeset
technical product with real elevation" (Linear's depth, a mechanical keyboard's
keycaps) — not "AI SaaS gradient template," not glassmorphism, not floating 3D
objects. Every layer of depth must map to a real UI layer (surface → raised control →
pressed state), never decoration for its own sake.

**Every visual element must justify its existence functionally.** If you can't say why
a shadow/gradient/icon is there, remove it.

**Update (v2 — tactile/3D direction):** the product now uses *functional depth*, not
decoration. "3D" means physically-plausible elevation — layered surfaces, inset
highlights, raised/pressed states — applied only to interactive surfaces that benefit
from it (composer, model button, sidebar active state, popovers). It does NOT mean 3D
objects, glow, gradients, or glassmorphism. Depth communicates hierarchy and state,
never ornament. Message text itself stays flat and editorial — depth belongs to
controls, not prose.

## 1a. Depth System (v3 — full 6-level elevation)
Every major surface in the product now participates in one shared depth scale, not
just the composer and popovers. Six levels, each with a defined shadow, highlight,
border, and role. Nothing gets an arbitrary one-off shadow value outside this scale.

All levels share one virtual light source (see §1b Lighting): light from
**top-left**, so every highlight sits on the top/left edge and every shadow falls
toward bottom/right. This is what makes six independently-styled levels read as one
coherent physical space instead of six unrelated components.

| Level | Name | Used for | Border | Shadow (light) | Top highlight |
|---|---|---|---|---|---|
| **0** | Background | `<body>`, page canvas | none | none | none — see §6 (Background) for the one permitted tonal variation |
| **1** | Workspace | main chat column, settings page body | none | none | none — sits directly on Level 0, distinguished only by content, not depth |
| **2** | Panel | sidebar, header, message column background | 1px `--border` | `0 1px 2px rgba(0,0,0,.04)` | none (too large a surface for a highlight to read as physical) |
| **3** | Card | list rows, user message bubble, capability badge, settings row, resting model tile | 1px `--border` | `0 1px 3px rgba(0,0,0,.05)` | none at rest |
| **4** | Control | composer shell, model trigger, send/stop button, new-chat button, toggle | 1px `--border` | `0 2px 6px rgba(0,0,0,.08)` | `inset 0 1px 0 rgba(255,255,255,.5)` light / `rgba(255,255,255,.04)` dark |
| **5** | Floating | model picker popover/sheet, tooltips, dropdown menus, settings toggle thumb at rest | 1px `--border` | `0 8px 24px rgba(0,0,0,.14)` | `inset 0 1px 0 rgba(255,255,255,.6)` light / `rgba(255,255,255,.05)` dark |

States (apply to Level 4 and 5 elements only — Levels 0–3 are static, never hover/press):
- **Hover** (`--depth-hover`): shadow scales up one step (L4→ use L5's shadow value
  at 60% opacity; L5 → same shadow, 20% stronger blur) + `translateY(-1px)`.
- **Pressed** (`--depth-pressed`): shadow drops to `0 1px 2px rgba(0,0,0,.06)`,
  `translateY(0.5px)`, highlight removed entirely — the control visually compresses
  into the surface it sits on.
- **Selected/active** (list rows, model tiles, sidebar active item): promotes a
  Level-3 card to Level-4's shadow value *without* the inset highlight (selection is
  "raised," not "glossy") plus a 2px `--accent` inset border on the left edge only.

Dark theme: every shadow's opacity roughly doubles; highlights become faint
(`rgba(255,255,255,.04–.05)`) rather than bright — a raised surface in dark mode reads
mainly through a lighter fill (`--surface-2`/`--surface-3` vs `--bg`) plus that faint
top edge, not through shadow alone, since dark shadows have little to contrast against.

Rules:
- Never stack more than the ingredients listed per level (border + shadow +
  optional highlight). No extra glows, no colored shadows except the `--accent`
  selection border.
- Only Level 4 and 5 surfaces get a highlight — that's what reads as "raised" vs.
  "resting." A Level-3 card never gets a highlight even on hover (see next rule).
- Level 3 cards get hover/press feedback via **background shift** (`--surface` →
  `--surface-2`) and a *shadow-only* lift (no highlight added), not the full Level-4
  treatment — this keeps list rows and message bubbles visually subordinate to real
  controls.
- Level 0 and 1 are structural, never decorated — seeing depth applied there is a bug.
- Every Level-4/5 interactive element needs all three states styled (resting, hover,
  pressed); a control that doesn't visibly compress on click reads as broken.

## 1b. Lighting System
One consistent virtual light source, top-left, at a shallow angle — this is a subtle
product-level lighting cue, not a dramatic skeuomorphic effect:
- Highlights (inset top-edge lines) always sit on the **top** edge, never bottom/side.
- Shadows always fall **down and slightly right** (`x: 0, y: positive` in every shadow
  value above — never negative-x or upward shadows).
- On hover-lift, the element moves toward the light (`translateY(-1px)`, i.e. up and
  toward the viewer) — shadow grows to match the increased implied height.
- On press, the element moves away from the light (`translateY(0.5px)`, down) —
  shadow shrinks and highlight disappears, as if the surface met the light source and
  flattened against it.
This single rule (light from top-left, shadow down-right, nothing else) is what keeps
sidebar, composer, popovers, and cards feeling like one physical space rather than
independently-designed components.

## 1c. Optional Micro-Parallax
On desktop only, Level-4 and Level-5 surfaces MAY apply an extremely subtle
pointer-tracked tilt: on `mousemove` within the element's bounds, shift the inset
highlight position by up to 2px toward the cursor (CSS custom properties
`--px`/`--py` updated via JS, consumed by the highlight's `background-position` or a
radial-gradient center) — never a 3D `rotateX/rotateY` transform, never a
"tilt-the-whole-card" effect. This is reserved for the composer shell and the model
picker panel only; applying it to every card would be visual noise.
Hard requirements:
- Disabled entirely when `prefers-reduced-motion: reduce` matches.
- Disabled entirely on touch/coarse-pointer devices (`(hover: none)` or viewport
  <768px) — mobile never runs this.
- Effect must be implemented as a passive, rAF-throttled listener; never re-render
  React state on every mousemove tick — write directly to a CSS variable via
  `element.style.setProperty`.
- If implementing this adds meaningful complexity or risk before the rest of the
  redesign is solid, it is the first thing to cut — every other rule in this document
  is required; this one is explicitly optional polish.

## 2. Explicitly Banned Patterns
- Glassmorphism / frosted blur panels
- Purple-to-blue or pink-to-orange decorative gradients
- Glowing blobs, floating orbs, decorative circles
- Gradient text
- Heavy multi-layer drop shadows
- Overused pill buttons for everything (use pills only for real filter/tag semantics)
- Icons next to every single label "for decoration"
- Fake dashboard stat cards with no real data
- Rounded-corner-everything at the same radius with no hierarchy
- Skeleton shimmer that never resolves (fake loading)

## 3. Color System
Two themes, both neutral-first with a single accent.

**Base (light)**
- `--bg`: #FAFAF9 (warm off-white, not pure white)
- `--surface`: #FFFFFF — Level 2/3 fill (panels, resting cards)
- `--surface-2`: #F2F1EE — Level 4 fill (controls) and hover/selected state of Level 3
- `--surface-3`: #EAE8E3 — Level 5 fill (floating panels), one step darker again so a
  popover reads as sitting *above* the panel it opened from, not the same plane
- `--border`: #E4E2DD
- `--text-primary`: #1C1B19
- `--text-secondary`: #6B6862
- `--text-tertiary`: #9C988F

**Base (dark)**
- `--bg`: #121110
- `--surface`: #181715
- `--surface-2`: #201F1C
- `--surface-3`: #262420
- `--border`: #2C2A26
- `--text-primary`: #F2F0EC
- `--text-secondary`: #A8A49B
- `--text-tertiary`: #77736A

**Accent** — single accent only, used sparingly (active states, send button, focus ring):
- `--accent`: #D9622B (warm burnt orange — deliberately NOT purple/blue, to avoid
  "generic AI" coding)
- `--accent-contrast`: #FFFFFF

**Semantic**
- `--danger`: #C4432B
- `--success`: #4B7A5A
- `--warning`: #B8862B

No other hues. No rainbow provider badges — providers are distinguished by a small
monogram letter, not color-coding.

## 3a. Background (Level 0)
The page background is not perfectly flat. Apply one extremely subtle radial tint,
fixed to the viewport, to imply the workspace sits in shallow ambient light from the
same top-left source as everything else:
```css
background:
  radial-gradient(ellipse 1200px 800px at 15% -10%,
    color-mix(in srgb, var(--accent) 3%, transparent), transparent 60%),
  var(--bg);
```
This must stay at ≤3% accent mix and never be visible as a "gradient" in the banned
sense (§2) — it should only be detectable as a faint warmth in the top-left corner
when compared side-by-side with flat `--bg`, not as an obvious design element. Dark
theme uses the same gradient at ≤4% mix (dark surfaces need slightly more to register
at all). This is the only gradient permitted anywhere in the product.

## 4. Typography
- UI font: `Inter` (system fallback stack). Chat prose font: same, but slightly larger
  line-height for readability.
- Monospace (code): `"JetBrains Mono", ui-monospace, SFMono-Regular, monospace`
- Scale (desktop):
  - Display (empty state headline): 28px / 1.2 / 600
  - H1 (settings page titles): 20px / 1.3 / 600
  - Body: 15px / 1.6 / 400
  - Small/meta (timestamps, model tags): 12.5px / 1.4 / 500, `--text-secondary`
  - Code: 13.5px / 1.55
- Never use font-weight 800/900. Max weight in the whole app is 600 (semibold).
- Letter-spacing: 0 for body; -0.01em for headings only.

## 5. Layout
```
┌───────────┬──────────────────────────────────────────┐
│           │  [model pill]              [share] [•••]  │
│  Sidebar  ├──────────────────────────────────────────┤
│  (260px)  │                                            │
│           │              Message list                 │
│  - search │              (max-width 720px, centered)   │
│  - + new  │                                            │
│  - history│                                            │
│  - settings├──────────────────────────────────────────┤
│           │              Composer (max-width 720px)    │
└───────────┴──────────────────────────────────────────┘
```
- Sidebar: fixed 260px desktop, collapses to icon rail at <1024px, becomes a full
  slide-over drawer at <768px (mobile), triggered by a hamburger in the chat header.
- Content column max-width 720px, centered — never full-bleed text (readability).
- Vertical rhythm: 24px between message groups, 8px between a role-label and its
  content, 16px composer internal padding.
- Border radius scale: 6px (inputs, small controls), 10px (cards, popovers), 14px
  (composer container only). No 20px+ "bubble" radii.

## 6. Model Selector — Location & Component
**Location (v2):** the model selector lives inside/directly above the composer, not
in the header. The header no longer shows the current model at all (see §7a). This is
deliberate: the model that will answer the *next* message should be visually adjacent
to the place that message is typed, not disconnected at the top of the screen.

- Trigger pill sits on the composer's bottom toolbar, left-aligned, alongside the
  attach button: `✦ Model Display Name  ⌄`. Styled as a depth-2 raised control (see
  §1a) — NOT a giant pill spanning the width, NOT a plain flat button. Height 32px,
  radius 8px, padding 0 10px, monogram or ✦ glyph + name + chevron.
- Hover → depth-3 (slight lift). Active/pressed → `--pressed` state. Popover open →
  visually "docked," border color shifts to `--accent`-tinted, no lift while open.
- Popover: 380px wide desktop (or matches composer width if narrower), radius 10px,
  1px border, depth-2 shadow, opens *upward* from the composer (anchored above the
  trigger, since the trigger sits near the bottom of the viewport) with 160ms
  fade + 6px upward translate.
- On mobile: opens as a bottom sheet (see §9a), not a popover — a popover anchored to
  a bottom toolbar on a small screen has nowhere good to render.
- Search input: borderless, bottom 1px divider, 14px padding, placeholder
  "Search models or providers…".
- Provider filter row: horizontal scroll of text chips (not pills with heavy fill) —
  active chip gets `--accent` underline (2px), not a filled background.
- Model row: 44px height (40px desktop is fine, but mobile touch targets need ≥44px —
  use 44px universally rather than branching), monogram (single letter, `--surface-2`
  circle 20px) + name/provider stacked (see §6a) + right-aligned meta (context length)
  + capability glyphs (max 4, 14px, `--text-tertiary`, only rendered when `true`).
- Selected row: left 2px `--accent` bar, `--surface-2` background. No checkmark icon
  needed — the bar is enough.
- The composer always shows the active model name even when the popover is closed —
  the trigger pill itself IS the "current model" indicator (see §7a for why nothing
  else needs to show it).

## 6a. Model Display Formatting
Raw model IDs are internal data only — never shown as the primary label.
`siliconflow/deepseek-ai/DeepSeek-V4-Pro` renders as a two-line unit wherever space
allows (model row in the picker, composer trigger's tooltip/expanded state):

```
DeepSeek V4 Pro
SiliconFlow · 1M context
```

In the compact composer trigger (single line, limited width), collapse to
`DeepSeek V4 Pro ▾` and let the provider + context length show in the popover row
instead. Never show the raw slash-delimited ID as the visible label anywhere in the
product; it may appear in a tooltip or dev-facing surface only.

## 6b. Provider Name Normalization
Provider prefixes from the model ID (the segment before the first `/`) must map to a
human-readable label via an extendable table, e.g. `ag` → "Antigravity", `cf` →
"Cloudflare", `gc` → "Google", `gcli` → "Grok", `nvidia` → "NVIDIA", `groq` → "Groq",
`openrouter` → "OpenRouter", `mistral` → "Mistral", `ps` → "Poolside", `siliconflow` →
"SiliconFlow". An unmapped prefix still renders gracefully — capitalize the raw prefix
rather than showing it blank or crashing. Never show a bare unexplained short code
(e.g. "AG", "CF") as the provider label in any UI surface.

## 6c. Mobile Model Picker
On viewports under 768px, the model selector does not open as a popover (there's no
good anchor point near the bottom of the screen). Instead it opens as a bottom sheet:
- Slides up from the bottom edge, rounded top corners only (14px), `--depth-2` shadow
  facing upward, 160–220ms ease-out with an 8–12px translate — no bounce/spring.
- Height: content-based up to ~75% of viewport, internally scrollable model list.
- A small drag handle bar (4px × 36px, `--border` color) at the top center signals
  it's a sheet, not a modal.
- Same internal content as the desktop popover: search, provider chips, grouped list.
- Backdrop: a plain semi-transparent scrim (`rgba(0,0,0,0.3)`), tapping it closes the
  sheet — no blur-behind effect (that's glassmorphism, which is banned).
- The composer itself stays fixed above the mobile keyboard using `env(safe-area-inset-bottom)`
  padding and viewport-relative units that account for the visual viewport, not just
  `100vh`, so the send button is never hidden behind the OS keyboard.

## 7. Composer
**Now the visual focal point of the screen (v2).** Previously a flat rectangle; it's
now the one clearly "raised" surface in the main view, styled at `--depth-2` (see
§1a) — a deliberately tactile container rather than a plain bordered box.

- Container: 14px radius, `--depth-2` (1px border + shadow + inset top highlight).
  On focus-within: shift to `--depth-3` (slight lift, no color change) — this is the
  ONE allowed "excessive" moment of elevation in the whole product, because it's the
  primary input surface and the lift communicates "you're now composing."
- Internal layout, two rows:
  - Row 1: auto-grow textarea, 15px, max ~10 visible lines then internal scroll.
  - Row 2 (toolbar): model selector trigger (§6) on the left, attach button next to
    it (capability-conditional, only rendered for vision-capable models), send/stop
    button right-aligned.
- Send button: 32px square, radius 8px, `--accent` fill, depth-1 (small controls don't
  need the full depth-2 treatment). Disabled state = `--surface-2` fill +
  `--text-tertiary` icon, pointer-events disabled (never opacity-only).
- While streaming: send button becomes a stop (square icon) button, `--danger`-tinted
  border only, not filled red (avoid alarming color).
- Press feedback: clicking send, stop, attach, or the model trigger all transition to
  `--pressed` for the duration of the press — this is what makes the surface feel
  physical rather than flat-with-a-shadow.

## 7a. Header (simplified, v3)
The header no longer contains the model selector or any model name — that hasn't
changed since v2. What changes in v3: the header itself now reads as a thin **Level 2**
control surface (matching the sidebar's panel treatment) rather than being
completely undecorated. Minimal content: sidebar toggle (mobile) on the left, product
wordmark or current conversation title centered/left depending on space, and a small
connection-status indicator (`● Online` / `● Offline`, driven by the same health
check used in Settings) plus optional utility actions (a `⋯` conversation-options
menu) on the right. Height stays 56px, 1px bottom border, Level-2's flat shadow only
— still deliberately thin and non-dominant, never promoted to Level 4. Because the
composer always shows the active model, the header still never duplicates it —
duplicating state in two places invites them drifting out of sync visually.

## 7b. Loading States
No generic spinners anywhere in the product.
- **Model list loading** (in the model trigger and inside the picker before data
  arrives): a small three-dot pulse (`▰ ▰ ▰`, each dot a 4px square, `--text-tertiary`,
  staggered opacity animation 1.2s ease-in-out) next to "Loading models…" text. This
  is a content-level indicator, not a full-surface skeleton — the trigger keeps its
  normal Level-4 styling throughout.
- **Assistant message pending** (before the first token arrives): the existing single
  pulsing dot (`.dot` in Message component) — kept from v2, still correct, no change
  needed. Do not add a skeleton block here; a single dot is enough and avoids the
  "fake shimmer that never resolves" anti-pattern (§2).
- **Streaming**: the blinking cursor at end of text (§8), no additional loading
  chrome once tokens start arriving.
- Loading states never use a spinning circle/ring — every loading indicator in the
  product is either dots (pulse) or a cursor (blink), for visual consistency.

## 7c. Error States
Errors get a **Level 3** card, not a bare text line, when they're actionable:
- **Chat generation error** (inline, replacing the failed assistant message): a
  Level-3 card, `--danger`-tinted 1px border (not a filled red background — an
  outline only, per §2's "avoid alarming color" principle carried over from the send
  button), containing the error copy (from prd.md §10) plus two Level-4 inline
  buttons: **Retry** (re-sends the same user message to the same model) and **Change
  model** (opens the model picker directly — reuses the composer's picker, doesn't
  spawn a second one).
- **Model list load error**: shown inline where the model trigger would be, same
  Level-3 card treatment, with a **Retry** button that re-runs the `/v1/models` fetch.
- Both buttons are real — Retry re-invokes the same send/fetch path already used
  elsewhere (`useChatStream.send` / `useModels.reload`), never a decorative no-op.
- Toast notifications are not used anywhere in the product (copy-button feedback and
  errors both live inline, per this section and §8) — no floating toast layer exists.

## 8. Messages (v3)
- No chat bubbles for assistant messages — flush-left text block with a small
  role/model label above it (`Assistant · Gemini 3.1 Pro`, 12px, `--text-secondary`).
  Assistant text stays at Level 1 (workspace) — no border, no shadow, ever. This is
  deliberate: message *content* is prose on a surface, not a control.
- User messages: right-aligned, `--surface-2` background block, radius 10px, max-width
  70% of column, styled at **Level 3** only (per §1a table) — this is the ONE place a
  "bubble" is acceptable, kept subtle. Never Level 4 — a message bubble that looks as
  "raised" as the composer competes with it for attention.
- Code blocks are a small **Level 4** module embedded in Level-1 prose — the one
  exception to "nothing in the message list exceeds Level 3," because a code block is
  functionally a tool (copy action) embedded in content, not plain text. Structure:
  outer frame at Level 4 (border + shadow + top highlight, `--surface-2` bg, 10px
  radius) containing a header bar (language label left, copy button right,
  bottom-divider) and a recessed inner scroll area for the code itself — the code
  text sits on `--surface-2`, one shade back from the header, so the block reads as
  "frame + recessed content" rather than one flat tinted box. Copy button is a small
  Level-4 control with its own hover/press states; shows a checkmark for 1.5s after
  copy, not a toast.
- Tables: 1px `--border` rules only, no zebra striping, header row `--text-secondary`
  uppercase 11px letter-spaced. Tables stay at Level 1 — no card wrapper.
- Streaming cursor: a simple 2px-wide blinking block at end of text, `--text-primary`
  color — not a spinner, not a glowing dot.
- Error state on a failed assistant message (see §7c below) is the one place a
  message can carry Level-3 card styling with inline Retry/Change-model actions —
  see the Error States spec.

## 9. Sidebar (v3 — physical panel)
Full layering, per §1a:
- **Level 2**: the sidebar itself — `--surface` fill, 1px right border, flat shadow.
  A large structural panel "attached to the workspace," not a raised card.
- **Level 3 (resting)**: each conversation list item — no shadow at rest, just the
  row; on hover, background shifts `--surface` → `--surface-2` and gains the Level-3
  shadow (`0 1px 3px rgba(0,0,0,.05)`) — a very slight lift, not a highlight.
- **Level 4 (selected)**: the active conversation — promoted to the Card→Control
  transition described in §1a's "selected/active" rule: `--surface-2` background,
  Level-3's shadow scaled toward Level-4, plus a 2px `--accent` inset border on the
  left edge only. This is the one place a left accent bar is used outside the model
  selector (§6), and it's justified here because it's the primary "where am I"
  wayfinding cue in the sidebar — no conflict with §6's rule since that rule was about
  not overloading decorative left-bars, and this one is functional (selection state).
- **New Chat button**: styled as a full Level-4 Control (§1a) — border, shadow,
  top-edge highlight, hover-lift, and a real pressed-compression state on click. This
  is a primary action, so it gets the same physical treatment as the send button, not
  a flat list-style row.
- Conversation list item: 36px height, truncated title, relative timestamp
  right-aligned only on hover (hidden otherwise to reduce noise), hover reveals a
  `•••` menu (rename/delete) — no menu visible at rest. The `•••` menu itself, when
  open, is a Level-5 Floating surface (popover treatment).
- Search: inline at top of sidebar, same borderless-with-divider style as model search,
  for consistency — search inputs stay flat (no depth) since they're text fields, not
  physical controls.
- Settings link (bottom of sidebar): flat at rest (Level 2, same as its parent panel),
  gains Level-3 hover treatment only — it's a navigation link, not a primary action,
  so it doesn't need the New Chat button's full Level-4 treatment.

## 10. Empty State (v3)
- Centered in the message column, NOT vertically centered in the whole viewport (sits
  ~30% from top so composer stays visually anchored below).
- Headline (Display scale) + one line of supporting text + a row of 4–6 action chips.
- Chips are now real **Level 3** cards (not flat outlined buttons): resting state has
  the Level-3 shadow, hover promotes to a Level-4-style lift (shadow grows,
  `translateY(-1px)`) without gaining the top-edge highlight (chips are cards, not
  controls — see §1a's Level-3-hover rule), press compresses per the standard pressed
  state. This makes them read as tactile without over-promoting a secondary action to
  the same visual weight as the send button.
- Still no illustration, no icon mascot, no gradient panel behind the whole block —
  the only permitted gradient in the entire product is the Level-0 background wash
  (§3a), and it must not be visible as a "panel behind the empty state."
- Clicking a chip populates the composer via `onPickStarter` (already wired) — never
  decorative; the "Compare two models" chip stays removed (v2 decision) since it had
  no real destination and a dead action would violate §17 of this brief.

## 11. Motion (v3)
- Five allowed transitions app-wide: 120ms ease-out for hover/focus states (Level-3
  and Level-4 lift), 160ms ease-out for popover/drawer/bottom-sheet enter (paired with
  6–12px translate, not scale+fade+blur combos), 100ms ease-out for the
  raised→pressed compression on click (must feel immediate, not floaty), the
  text-streaming append itself (no animation on the append — it just appears, token
  by token, no fade-in per token), and the optional micro-parallax highlight shift
  (§1c), which is a continuous but rAF-throttled CSS-variable update, not a
  keyframe/transition.
- No page-load entrance animations. No staggered list animations. No spring/bounce
  easing anywhere, including on the composer lift or the pressed-state compression —
  these are linear/ease-out state changes, not playful bounces.
- Hover lift is always exactly `translateY(-1px)`; press compression is always
  exactly `translateY(0.5px)` — these two values are used everywhere a Level-4/5
  element needs hover/press motion, never customized per component (see §1b).

## 12. Accessibility
- All interactive elements keyboard-reachable; visible focus ring = 2px `--accent` at
  2px offset, no glow/blur on focus rings.
- Color contrast: body text vs bg must hit WCAG AA minimum in both themes.
- `prefers-reduced-motion` disables the 120/160ms transitions.

## 13. Provider Monogram Rule
Since no color-coding per provider (see §3), providers are visually distinguished only
by a single uppercase letter derived from the normalized provider name, inside a
`--surface-2` circle. This keeps the palette calm even with 8+ providers.

## 14. Anti-Slop Checklist (v3 — run before shipping any screen)
- [ ] No gradient anywhere except the one ≤3–4% Level-0 background wash (§3a) — zero other gradients in the product
- [ ] No shadow beyond the Level 0–5 + hover/pressed scale in §1a — nothing hand-tuned per component
- [ ] No icon without a specific functional label/purpose
- [ ] No radius above 14px anywhere
- [ ] Only one accent hue used, and only for interactive/active states
- [ ] Nothing pulses, glows, or floats continuously (loading dots and streaming cursor are the only permitted repeating animations — both content-level, not surface-level)
- [ ] Model selector lives in/above the composer — never in the header
- [ ] No provider ever shown as a bare unexplained prefix code (e.g. "AG", "CF") — always the mapped human label
- [ ] No raw slash-delimited model ID shown as a primary UI label
- [ ] Every Level-4/5 control has a visibly distinct hover and pressed state
- [ ] Message prose never exceeds Level 1; message list content never exceeds Level 3 (user bubble) except the Level-4 code block exception in §8
- [ ] Every highlight sits top-edge, every shadow falls down-right — one consistent light source (§1b) across every component checked
- [ ] Parallax (§1c), if implemented, is absent on mobile/touch and under reduced-motion — verify by toggling both
- [ ] No spinning-circle loading indicator anywhere — only dot-pulse or blinking cursor (§7b)
- [ ] Every error state offers a real, working action (Retry / Change model) — never a bare message with no way forward
- [ ] The Level-0 background wash is not perceptible as a "gradient background panel" — compare side-by-side with flat `--bg` to confirm it's genuinely subtle
