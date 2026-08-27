# design.md — Nexa Visual & UX System

## 1. Design Philosophy
Restrained, editorial, typographic. Think "a well-typeset technical product" (Linear,
Vercel dashboard, Arc's calmer moments) — not "AI SaaS gradient template."

**Every visual element must justify its existence functionally.** If you can't say why
a shadow/gradient/icon is there, remove it.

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
- Shadows: exactly one elevation token, used only for popovers/menus:
  `0 4px 16px rgba(0,0,0,0.08)` light / `0 4px 16px rgba(0,0,0,0.4)` dark. Nothing else
  gets a shadow.

## 6. Model Selector Component
- Trigger pill: `[monogram] Model Display Name  ⌄` — border 1px `--border`, radius 8px,
  height 36px, no background fill at rest; `--surface-2` on hover.
- Popover: 380px wide, radius 10px, 1px border, the one allowed shadow token.
- Search input: borderless, bottom 1px divider, 14px padding, placeholder
  "Search models or providers…".
- Provider filter row: horizontal scroll of text chips (not pills with heavy fill) —
  active chip gets `--accent` underline (2px), not a filled background.
- Model row: 40px height, monogram (single letter, `--surface-2` circle 20px) + name +
  right-aligned meta (context length) + capability glyphs (max 4, 14px, `--text-tertiary`,
  only rendered when `true`).
- Selected row: left 2px `--accent` bar, `--surface-2` background. No checkmark icon
  needed — the bar is enough.

## 7. Composer
- Single rounded container (14px radius, 1px border), NOT a floating shadowed island.
- Auto-grow textarea, 15px, max ~10 visible lines then internal scroll.
- Bottom-right inside the same container: capability-conditional buttons (attach image
  only if vision model) + send button.
- Send button: 32px square, radius 8px, `--accent` fill, disabled state = `--surface-2`
  fill + `--text-tertiary` icon, no opacity-only disabled state (must also disable
  pointer events and change fill, since opacity-only disabled reads as a bug not a
  state).
- While streaming: send button becomes a stop (square icon) button, `--danger`-tinted
  border only, not filled red (avoid alarming color).

## 8. Messages
- No chat bubbles for assistant messages — flush-left text block with a small
  role/model label above it (`Assistant · Gemini 3.1 Pro`, 12px, `--text-secondary`).
- User messages: right-aligned, `--surface-2` background block, radius 10px, max-width
  70% of column — this is the ONE place a "bubble" is acceptable, kept subtle.
- Code blocks: `--surface-2` bg, 10px radius, header bar with language label (left) +
  copy button (right, icon-only, tooltip on hover). Copy button shows a checkmark for
  1.5s after copy, not a toast.
- Tables: 1px `--border` rules only, no zebra striping, header row `--text-secondary`
  uppercase 11px letter-spaced.
- Streaming cursor: a simple 2px-wide blinking block at end of text, `--text-primary`
  color — not a spinner, not a glowing dot.

## 9. Sidebar
- Conversation list item: 36px height, truncated title, relative timestamp
  right-aligned only on hover (hidden otherwise to reduce noise), hover reveals a
  `•••` menu (rename/delete) — no menu visible at rest.
- Active conversation: `--surface-2` background, no left bar (reserve that visual
  language for the model selector only, avoid overloading one pattern everywhere).
- Search: inline at top of sidebar, same borderless-with-divider style as model search,
  for consistency.

## 10. Empty State
- Centered in the message column, NOT vertically centered in the whole viewport (sits
  ~30% from top so composer stays visually anchored below).
- Headline (Display scale) + one line of supporting text + a row of 4–6 action chips
  (outlined, radius 8px, not filled, not full pills).
- No illustration, no icon mascot, no gradient background panel behind it.

## 11. Motion
- Only three allowed transitions app-wide: 120ms ease-out for hover/focus states, 160ms
  ease-out for popover/drawer enter (paired with 8px translate, not scale+fade+blur
  combos), and the text-streaming append itself (no animation on the append — it just
  appears, token by token, no fade-in per token).
- No page-load entrance animations. No staggered list animations.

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
- [ ] No shadow except the one popover elevation token
- [ ] No icon without a specific functional label/purpose
- [ ] No radius above 14px anywhere
- [ ] Only one accent hue used, and only for interactive/active states
- [ ] Nothing pulses, glows, or floats
