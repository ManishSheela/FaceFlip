# FaceFlip Design System

FaceFlip is a spontaneous video-chat platform — random matches, no profiles, genuine moments. The design language is built around the metaphor of a **camera viewfinder**: precision crosshair corners, blueprint grid motifs, mono-font status readouts, and a signature animated radial glow that pulses behind every light-theme surface.

**Source:** `FaceFlip UX Redesign.dc.html` — a full 14-state interactive prototype authored in this project. No external Figma or codebase was provided; the design system is derived entirely from that prototype.

---

## Visual Foundations

### Colors
Two-mode palette: a warm off-white **light shell** for onboarding/marketing, and a deep navy **dark immersive** mode for live video sessions.

- **Primary blue** `oklch(0.55 0.085 250)` — CTAs, active states, progress
- **Navy deep** `oklch(0.16 0.025 250)` — matching/call backgrounds
- **Surface warm** `oklch(0.955 0.006 75)` — page background
- **Green** `oklch(0.64 0.13 150)` — online, connected, success, add-friend
- **Amber** `oklch(0.72 0.13 80)` — premium gates, warnings
- **Red** `oklch(0.52 0.06 25)` — end call, destructive, muted state

All accent colors share chroma ≈ 0.1 and lightness ≈ 0.6; only hue varies.

### Typography
- **Headline:** Archivo 900, tracking −0.015em — used for hero copy, screen titles, match announcements
- **UI / Body:** Inter 400–700 — all labels, descriptions, buttons, metadata
- **Mono:** IBM Plex Mono 400–500, tracking +0.04–0.14em — timers, status pills, corner marks, eyebrow labels

### Spacing
4 px base unit. Common values: 6, 8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 40, 56 px.

### Border radii
- `--radius-sm` 6px — tight chips, small badges
- `--radius-md` 10px — cards, panels
- `--radius-lg` 14px — modals, sheets
- `--radius-xl` 24px — large pill buttons
- `--radius-pill` 40px — control dock, full-pill CTAs
- `--radius-full` 9999px — avatar circles, circular buttons

### Shadows
- **Card:** `0 1px 4px oklch(0.15 0.01 260 / 0.07)`
- **Modal:** `0 20px 60px oklch(0.15 0.01 260 / 0.12)`
- **CTA glow:** `0 10px 28px var(--color-blue) / 0.32`

### Backgrounds & Texture
Light screens always carry:
1. A drifting crosshatch grid (repeating-linear-gradient, 40px cell, ~35% opacity) — the "blueprint" motif
2. A radial blue glow centred on the hero content (pulsing via `ff-glow` keyframe)
3. Two to three orbiting colour blobs (`ff-orbit1/2/3` keyframes)

Dark/call screens use a repeating 45° diagonal stripe (`oklch(0.15) / oklch(0.125)`) as a placeholder texture behind live video.

### Animations
| Keyframe | Usage |
|---|---|
| `ff-pulse` | Radar rings expanding from match avatar |
| `ff-spin` | Loading spinner |
| `ff-orbit1/2/3` | Floating blobs behind light screens |
| `ff-glow` | Radial glow breathing |
| `ff-grid-drift` | Grid background slow drift |

### Viewfinder corners
Four L-shaped corner marks (20–26 px, 2 px border, 30% white) frame the partner video tile — the single strongest brand signature. Reuse on any "camera framing" surface.

### Cards
White fill, `--radius-md`, `--shadow-card`, `1px solid --color-border`. On dark surfaces: `oklch(0.28 0.02 250)` fill, no shadow, subtle border.

### Hover / press states
Buttons darken 0.05 L on hover; circle buttons scale(0.94) on press. No colour change on text links — underline only.

### Corner marks (brand motif)
`+` characters (monospace, ~14 px, `--color-border-strong`) at all four corners of bordered content areas — lifted directly from the blueprint / viewfinder metaphor.

---

## Content Fundamentals

- **Tone:** Playful and direct. Short sentences. Light humour in empty states and error copy.
- **Voice examples:** "They flipped away." / "Still hunting… this one's shy." / "Let's flip →"
- **Casing:** Sentence case for body copy; ALL CAPS for mono micro-labels (MIC ON, CAM OFF, NEXT).
- **Emoji:** Not used. Unicode dingbats (×, →, +) are acceptable.
- **Person:** Second person ("your", "you"). First person plural avoided.

---

## Iconography

No external icon library. All icons are CSS-only geometric shapes:
- **Mic:** Rounded-top capsule + vertical stand line (border only, no fill)
- **Camera:** Rounded rectangle + circle lens (border only)
- **Loading:** Circle with `border-top` coloured, animated via `ff-spin`
- **Lock (premium):** Rounded rect body + arc shackle built from divs
- **Viewfinder corners:** Two-sided border L-shapes via `border-top + border-left` etc.

No SVG icon set. When icons are needed beyond the above, use short text labels ("Flag", "End", "Add").

---

## Intentional additions (no source counterpart)
- `PremiumGate` — amber lock overlay reused across any gated feature. Not in original mockup as a standalone component.

---

## Files

### Tokens
- `tokens/colors.css` — colour custom properties
- `tokens/typography.css` — font-face + type scale
- `tokens/spacing.css` — spacing + radius + shadow tokens
- `tokens/animation.css` — keyframes + duration/easing tokens

### Components
- `components/core/` — Button, Badge, Toggle, EmptyState, PremiumGate

### Call Components
- `components/call/` — VideoTile, ControlButton, MatchCard

### UI Kit
- `ui_kits/faceflip/` — Full interactive FaceFlip app shell

### Guidelines (specimen cards)
- `guidelines/` — Color, type, spacing, brand-motion specimen cards
