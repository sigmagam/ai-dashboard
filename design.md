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

## 1a. Depth System (elevation tokens)
A small physically-consistent scale replaces the single old elevation token. Each
level combines a border, a soft shadow, and (only when raised) a subtle inner
highlight on the top edge — never more than these three ingredients.

- `--depth-0` flat: 1px border only, no shadow. Used for page background, plain text areas.
- `--depth-1` resting surface: 1px border + `0 1px 2px rgba(0,0,0,.04)`. Used for cards, list rows, user message bubble.
- `--depth-2` raised control: 1px border + `0 2px 6px rgba(0,0,0,.08)` + inset top-edge highlight (`inset 0 1px 0 rgba(255,255,255,.5)` light / `rgba(255,255,255,.04)` dark). Used for the composer shell, the model button, popovers.
- `--depth-3` hover/elevated: same as depth-2 but shadow scales to `0 4px 12px rgba(0,0,0,.10)` plus `translateY(-1px)`. This is a *hover state* of a depth-2 element, not a standalone token.
- `--pressed`: shadow reduces to `0 1px 2px rgba(0,0,0,.06)`, `translateY(0.5px)`, inner highlight removed. This is the `:active` state of any depth-2 control.

Dark theme keeps the same structure with shadow opacity roughly doubled; the inset
highlight becomes faint (`rgba(255,255,255,.04)`) rather than absent — a raised
surface in dark mode reads mainly through a lighter fill (`--surface-2` vs `--bg`)
plus that faint top edge, not through shadow alone.

Rules:
- Never stack more than one shadow layer beyond what's specified above.
- Only depth-2 surfaces get the inset top-highlight — that's what reads as "raised."
- Depth-3 and pressed are *states* of a depth-2 element, not tokens to apply elsewhere.
- Nothing in the message list ever exceeds depth-1 (see §8).
- Every depth-2 control needs all three states styled: resting, hover (depth-3), and
  active (pressed) — a raised control that doesn't visibly compress on click reads as
  broken, not restrained.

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
- `--surface`: #FFFFFF
- `--surface-2`: #F2F1EE
- `--border`: #E4E2DD
- `--text-primary`: #1C1B19
- `--text-secondary`: #6B6862
- `--text-tertiary`: #9C988F

**Base (dark)**
- `--bg`: #121110
- `--surface`: #181715
- `--surface-2`: #201F1C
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

## 7a. Header (simplified, v2)
The header no longer contains the model selector or any model name. It becomes
minimal: sidebar toggle (mobile) on the left, product wordmark or current
conversation title centered/left depending on space, and optional utility actions
(e.g. a `⋯` conversation-options menu) on the right. Height stays 56px. No border
change, no depth treatment — the header stays flat (`--depth-0`); depth is reserved
for the composer and popovers so it doesn't get diluted by overuse. Because the
composer always shows the active model, the header does not need to duplicate it —
duplicating state in two places invites them drifting out of sync visually.

## 8. Messages
- No chat bubbles for assistant messages — flush-left text block with a small
  role/model label above it (`Assistant · Gemini 3.1 Pro`, 12px, `--text-secondary`).
- User messages: right-aligned, `--surface-2` background block, radius 10px, max-width
  70% of column, styled at `--depth-1` only (subtle, not raised) — this is the ONE
  place a "bubble" is acceptable, kept subtle. Never depth-2 — a message bubble that
  looks as "raised" as the composer competes with it for attention.
- Code blocks: `--surface-2` bg, 10px radius, header bar with language label (left) +
  copy button (right, icon-only, tooltip on hover). Copy button shows a checkmark for
  1.5s after copy, not a toast.
- Tables: 1px `--border` rules only, no zebra striping, header row `--text-secondary`
  uppercase 11px letter-spaced.
- Streaming cursor: a simple 2px-wide blinking block at end of text, `--text-primary`
  color — not a spinner, not a glowing dot.

## 9. Sidebar
- Layering (v2): `--bg` (page) → sidebar surface at `--surface` with a 1px right
  border (`--depth-0`, it's a large flat panel, not a raised one) → conversation list
  items at `--depth-0` at rest → active conversation item at `--depth-1` (a faint
  inset-feeling selection, background shifts to `--surface-2` plus the depth-1 shadow
  scale) so the active chat reads as "physically selected" without becoming a raised
  card floating over its neighbors.
- Conversation list item: 36px height, truncated title, relative timestamp
  right-aligned only on hover (hidden otherwise to reduce noise), hover reveals a
  `•••` menu (rename/delete) — no menu visible at rest.
- Active conversation: `--surface-2` background + depth-1 treatment, no left bar
  (reserve that visual language for the model selector only, avoid overloading one
  pattern everywhere).
- Search: inline at top of sidebar, same borderless-with-divider style as model search,
  for consistency.

## 10. Empty State
- Centered in the message column, NOT vertically centered in the whole viewport (sits
  ~30% from top so composer stays visually anchored below).
- Headline (Display scale) + one line of supporting text + a row of 4–6 action chips
  (outlined, radius 8px, not filled, not full pills).
- No illustration, no icon mascot, no gradient background panel behind it.

## 11. Motion
- Four allowed transitions app-wide: 120ms ease-out for hover/focus states, 160ms
  ease-out for popover/drawer/bottom-sheet enter (paired with 6–12px translate, not
  scale+fade+blur combos), 100ms ease-out for the depth-2→pressed compression on
  click (must feel immediate, not floaty), and the text-streaming append itself (no
  animation on the append — it just appears, token by token, no fade-in per token).
- No page-load entrance animations. No staggered list animations. No spring/bounce
  easing anywhere, including on the composer lift or the pressed-state compression —
  these are linear/ease-out state changes, not playful bounces.

## 12. Accessibility
- All interactive elements keyboard-reachable; visible focus ring = 2px `--accent` at
  2px offset, no glow/blur on focus rings.
- Color contrast: body text vs bg must hit WCAG AA minimum in both themes.
- `prefers-reduced-motion` disables the 120/160ms transitions.

## 13. Provider Monogram Rule
Since no color-coding per provider (see §3), providers are visually distinguished only
by a single uppercase letter derived from the normalized provider name, inside a
`--surface-2` circle. This keeps the palette calm even with 8+ providers.

## 14. Anti-Slop Checklist (run before shipping any screen)
- [ ] No gradient anywhere except none (there should be zero gradients in the product)
- [ ] No shadow beyond the depth-0/1/2/3/pressed scale in §1a — nothing hand-tuned per component
- [ ] No icon without a specific functional label/purpose
- [ ] No radius above 14px anywhere
- [ ] Only one accent hue used, and only for interactive/active states
- [ ] Nothing pulses, glows, or floats (continuously — the one-time composer focus lift is a state change, not a float)
- [ ] Model selector lives in/above the composer — never in the header
- [ ] No provider ever shown as a bare unexplained prefix code (e.g. "AG", "CF") — always the mapped human label
- [ ] No raw slash-delimited model ID shown as a primary UI label
- [ ] Every depth-2 control has a visibly distinct hover and pressed state
- [ ] Message list never exceeds depth-1 — the composer remains the most "raised" element on screen
