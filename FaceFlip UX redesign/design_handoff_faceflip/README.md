# Handoff: FaceFlip UX Redesign

## Overview
FaceFlip is a spontaneous video-chat web app. Users land on a marketing page, authenticate (or join as a guest), set preferences, get matched with a stranger, and enter a live video call — all within a single `/app` shell with no full page reloads.

## About the Design Files
`FaceFlip UX Redesign.dc.html` is an **interactive HTML prototype** — a design reference, not production code. Open it in a browser to see all seven screens and their interactions. Your task is to recreate this UI in your target codebase (e.g. Next.js / React) using its existing patterns and component libraries. Do not ship the HTML file directly.

## Fidelity
**High-fidelity.** Colors, typography, spacing, border radii, shadows, and micro-interactions are all finalised. Recreate pixel-accurately.

---

## Route Architecture
| Route | Purpose |
|-------|---------|
| `/` | Marketing landing (SEO-indexable, works logged-out) |
| `/app` | Entire session shell — all screens below are internal client-side state, no route changes |

The `/app` shell runs a state machine: `landing → auth → preferences → matching → match_found → active_call` with `report` as an overlay state reachable from `active_call`.

---

## Design Tokens

### Colors
All colors are in OKLCH. Hex equivalents provided for tooling.

| Token | OKLCH | Hex approx | Usage |
|-------|-------|-----------|-------|
| `brand` | `oklch(0.55 0.085 250)` | `#4A72E8` | Primary actions, active states |
| `brand-dim` | `oklch(0.45 0.085 250)` | `#3558C8` | Hover on primary |
| `brand-tint` | `oklch(0.93 0.02 250)` | `#E8EEFB` | Selected chip backgrounds |
| `surface-light` | `oklch(0.955 0.006 75)` | `#F4F3EF` | Light screen background |
| `surface-dark` | `oklch(0.16 0.025 250)` | `#1A1D2E` | Matching / call screens |
| `surface-darker` | `oklch(0.1 0.015 250)` | `#0E1018` | Active call background |
| `surface-card` | `oklch(0.22 0.02 250)` | `#242838` | Dark card backgrounds |
| `border-light` | `oklch(0.87 0.006 75)` | `#DDDBD5` | Light mode borders |
| `border-dark` | `oklch(0.28 0.02 250)` | `#333648` | Dark mode borders |
| `text-primary-light` | `oklch(0.22 0.012 260)` | `#2A2C38` | Body text on light |
| `text-muted-light` | `oklch(0.48 0.012 260)` | `#6B6D7C` | Secondary text on light |
| `text-primary-dark` | `#ffffff` | `#ffffff` | Body text on dark |
| `text-muted-dark` | `oklch(0.65 0.02 250)` | `#8C90A8` | Secondary text on dark |
| `green` | `oklch(0.64 0.13 150)` | `#22C07A` | Online dot, live indicators |
| `amber` | `oklch(0.72 0.13 80)` | `#E8A020` | Premium badge |
| `red` | `oklch(0.52 0.06 25)` | `#C44A3A` | Destructive / report actions |
| `accent-bar` | `oklch(0.24 0.03 250)` | `#252840` | 4px top bar on dark screens |

### Typography
| Role | Family | Weight | Size | Line-height | Letter-spacing |
|------|--------|--------|------|------------|---------------|
| Display / Hero | Archivo | 900 | 48–58px | 1.05 | -0.015em |
| Section heading | Archivo | 700 | 22–28px | 1.2 | -0.005em |
| Card heading | Archivo | 700 | 14–18px | 1.2 | — |
| Body | Inter | 400 | 13.5–16px | 1.55–1.7 | — |
| Label / UI | Inter | 600–700 | 11–14px | — | — |
| Mono label | IBM Plex Mono | 500–600 | 9–12px | — | 0.04–0.14em uppercase |

Google Fonts import:
```
https://fonts.googleapis.com/css2?family=Archivo:wght@500;700;900&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap
```

### Spacing
Base unit: 4px. Common values: 6, 8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 40, 48px.

### Border Radius
| Context | Value |
|---------|-------|
| Buttons (pill) | 40px |
| Buttons (default) | 8px |
| Cards / panels | 10–16px |
| Chips / tags | 20px |
| Circular buttons | 50% |
| Logo mark | 10px |
| Input fields | 8px |

### Shadows
| Context | Value |
|---------|-------|
| Primary CTA | `0 8px 24px oklch(0.55 0.085 250 / 0.28)` |
| Modal | `0 20px 60px oklch(0.15 0.01 260 / 0.12)` |
| Report sheet | `0 24px 60px oklch(0 0 0 / 0.3)` |

---

## Animations / Keyframes

```css
@keyframes ff-pulse {
  0%   { transform: scale(0.7); opacity: 0.8; }
  100% { transform: scale(2);   opacity: 0; }
}
@keyframes ff-spin {
  to { transform: rotate(360deg); }
}
@keyframes ff-glow {
  0%, 100% { opacity: 0.55; }
  50%       { opacity: 0.85; }
}
@keyframes ff-grid-drift {
  0%   { background-position: 0 0; }
  100% { background-position: 40px 40px; }
}
```

Orbit animations (used on background blobs in light screens):
- `ff-orbit1`: 14s linear — translateX 220px
- `ff-orbit2`: 20s linear — translateX 310px, starts at 120°
- `ff-orbit3`: 10s linear — translateX 170px, starts at 240°

---

## Screens

---

### 1. Landing (`/`)

**Purpose:** Marketing page. Visible to all visitors; SEO-indexable.

**Layout:** Full-height flex column.
- 4px brand color top bar
- 56px fixed nav bar
- Remaining height: centered hero content

**Nav bar (`height: 56px`):**
- Left: logo mark (36×36px, 10px radius, brand bg) + wordmark "FaceFliip" (Archivo 900 17px) + "VIDEO CHAT" mono label
- Right: dark/light mode toggle button (34×34px, 9px radius) + user avatar chip (26px circle with gradient) + "Log out" ghost button

**Hero content (centered, max-width 480px cards / 440px text):**
- Animated grid background: repeating-linear-gradient at 40px intervals, drifting with `ff-grid-drift`
- Radial glow: 700×500px ellipse, animating with `ff-glow`
- Three orbiting blobs (absolute, origin at center)
- "VIDEO CHAT, REIMAGINED" — IBM Plex Mono 600 11px, 0.14em tracking, brand color
- "Every flip, a new face." — Archivo 900 58px, -0.015em tracking, center-aligned
- Subtitle — Inter 400 16px/1.6, muted color, max-width 440px
- Age consent card + CTA button (width 480px, border-radius 8px top / 8px bottom):
  - Top half: white card with toggle (confirmed on) + label
  - Bottom half: brand-color button "Flip into something real →" (padding 16px, Archivo 700 15px)
  - Corner "+" markers at each corner (monospace, muted)
- Stats row: 3-column border box (18,204 / 4.2M+ / 190+), Archivo 900 22px figures
- "How it works" row: 3 cards connected by arrows (steps 1–3)
- Feature cards row: 4 equal-width cards (Moderated, Instant match, No signup, Premium)

**Dark mode:** Toggled by the moon/sun button. Background, nav, card, text colors all shift. Implemented via state-driven inline style values.

---

### 2. Auth

**Purpose:** Let the user sign in or continue as a guest before entering the app.

**Layout:** Full-height, same animated grid + glow + orbit background as light screens. 4px dark accent bar at top. Vertically centered modal card.

**Modal card (`width: 390px`, `border-radius: 14px`, `padding: 32px`):**
- × dismiss button (top-right, 18px, muted)
- "Jump in" — Archivo 900 24px
- Subtitle — Inter 400 13.5px/1.55, muted
- "Continue as Guest" — full-width brand primary button (padding 14px)
- OR divider (1px lines + IBM Plex Mono label)
- "Continue with Google" — full-width outline button with Google SVG logo (18px)

---

### 3. Preferences (`onboarding` state)

**Purpose:** Quick setup before the first call. Guests see gender filter locked behind Premium.

**Layout:** Same animated background. 4px dark accent bar. Header row with logo + "Step 2 of 3". Scrollable content area centered at max-width 540px.

**Content sections (gap: 22px):**

**"Match with" (Premium-gated):**
- Row of pill chips: Anyone / Men / Women — opacity 0.45, pointer-events none
- Amber lock badge overlaid top-right: "Premium only" (amber border + bg)
- Amber info bar below: text + "Unlock with Premium" amber button

**"I am" (gender selector):**
- 3 equal-width tile buttons (flex row, gap 8px)
- Selected (Male): brand border + brand tint bg, brand text
- Unselected: light border, white bg, standard text
- Each has an inline SVG gender icon

**Video quality:**
- 3 equal-width tiles: Data saver / Standard (selected) / HD (PRO badge)
- Selected: brand border + tint bg
- PRO badge: amber pill, absolute top-right of tile

**Footer:**
- "Continue →" right-aligned brand primary button (padding 13px 32px)

---

### 4. Matching

**Purpose:** Searching for a peer. User waits with option to cancel.

**Layout:** Full-height dark (`surface-dark`). Logo top-left + × cancel top-right. Centered content.

**Center content:**
- Two concentric pulsing rings (`ff-pulse`, staggered by 0.75s): 2px brand border, inset 0
- Inner filled circle: 88px, `surface-card`
- "Looking for your next flip…" — Inter 700 16px, white
- Timer: IBM Plex Mono 500 12px, muted
- Tip text: Inter 400 12.5px, darker muted
- "Cancel" ghost button: border `border-dark`, transparent bg, white text, 22px radius

---

### 5. Match Found

**Purpose:** Show who was matched with before auto-connecting.

**Layout:** Full-height dark. Horizontal split (two equal flex columns) with a vertical divider.

**Left column (YOU):**
- 96px avatar circle (pink-hued dark bg, pink border)
- "YOU" mono label
- Gender chip: dark pill with SVG icon + color text

**Center (absolute, transform -50% -50%):**
- 14px green dot with glow ring
- "Found!" — Archivo 900 13px, white

**Right column (THEM):**
- 96px avatar circle (blue-hued)
- "THEM" mono label
- Gender chip

**Bottom bar (absolute, bottom 0):**
- Frosted glass: `oklch(0.12 0.02 250 / 0.8)` + `backdrop-filter: blur(8px)`
- "connecting in 2s…" mono label (left)
- "Not feeling it →" ghost button (right)

---

### 6. Active Call

**Purpose:** Live video call. 50/50 vertical split: your feed (left) + partner feed (right).

**Layout:** Full-height darker bg. Two equal flex columns separated by 1px dark border.

**Your feed (left half):**
- Full-bleed striped placeholder (hatch pattern) — replace with actual `<video>` element
- CSS `filter: blur(Xpx)` driven by blur slider value (0–1 → 0–15px)
- **Blur slider** (top-right, absolute): frosted glass pill — sun SVG + "BLUR" label + `<input type="range">` + numeric value
- **Hamburger menu** (top-left, absolute): 32px circle button, 3 white bars, opens dropdown menu

**Hamburger dropdown:**
- Frosted glass panel, 12px radius, 140px min-width
- Menu items: Add Friend / Friends / Settings / (divider) / Exit
- Friends and Settings items have onClick handlers

**Partner feed (right half):**
- Full-bleed striped placeholder — replace with `<video>` element
- **Gender chip** (top-left): frosted glass pill with gender SVG + colored text
- **Chat panel** (bottom, conditional): frosted glass overlay
  - Message list (height 160px, scrollable)
  - YOU messages: right-aligned, brand bg, `border-radius: 12px 12px 2px 12px`
  - THEM messages: left-aligned, `surface-card` bg, `border-radius: 12px 12px 12px 2px`
  - Input row: frosted glass input + send button (32px brand circle)

**"Chat with" filter** (top-right, absolute over full call, z-index 2):
- Frosted glass pill: "CHAT WITH" mono label + Anyone (active, brand bg) / Male / Female chips

**Control dock** (absolute bottom-16px, centered over left half — `left: 25%; transform: translateX(-50%)`):
- Frosted glass pill: `oklch(0 0 0 / 0.5)` + `backdrop-filter: blur(10px)`, padding 14px 28px, 44px radius
- 5 buttons in a row:

| Button | Size | Default bg | Active/off bg | Icon |
|--------|------|-----------|--------------|------|
| Mic | 48px circle | `surface-card` | red | mic SVG; slash when muted |
| Camera | 48px circle | `surface-card` | red | camera SVG; slash when off |
| Flip again | 68px circle | brand | — | "Flip again" text, glow ring |
| Chat | 48px circle | `surface-card` | brand | chat bubble SVG |
| Report | 48px circle | `surface-card` | — | flag SVG, amber stroke |

**Sub-panels (drawers, slide in from left, z-index 20):**

*Settings drawer (310px wide):*
- Header: "Settings" + × close
- Avatar (64px circle) with edit badge
- Display name field (read-only styled)
- Gender selector (3 tiles)
- Notification + online-status toggles
- "Save changes" brand button

*Friends drawer (310px wide):*
- Header: "Flip Friends" + × close
- Incoming request card (highlighted, brand border)
- Friend list items: avatar with online dot, name + status, call + chat icon buttons

---

### 7. Report / Block

**Purpose:** Report the current partner. Triggered from the flag button in the control dock.

**Layout:** Dark blurred overlay (`backdrop-filter: blur(6px)`) over the call screen. Centered white modal (420px wide).

**Modal sections:**

*Header:*
- Warning icon (36×36px amber tile, SVG)
- "Report this user" — Archivo 700 16px
- Subtitle: "Your report is anonymous. We review every one." — Inter 400 12px, muted

*Reason list (5 items):*
- Each: flex row, radio dot + label (Inter 500 13px)
- Selected: `brand-tint` row bg, brand dot
- Unselected: transparent bg, light border dot

*Footer:*
- "Also block this user" row: light bg tile, text + toggle (on by default)
- Subtitle: "They won't be able to match with you again."
- Action row: "Cancel" (ghost) + "Submit report" (red, flex: 2)
- Fine print: "Reviewed within 24 hours · Never shared with the reported user"

---

## Interactions & Behavior

| Action | Result |
|--------|--------|
| Dark mode toggle (landing) | All landing colors shift via state |
| Continue as Guest / Google | → Preferences screen |
| Continue (Preferences) | → Matching screen |
| Peer found | → Match Found screen |
| Auto-advance / skip | → Active Call screen |
| Hamburger → Friends | Opens friends drawer |
| Hamburger → Settings | Opens settings drawer |
| Mic button | Toggles muted state; button bg turns red |
| Camera button | Toggles camera off; button bg turns red |
| Chat button | Toggles chat panel; button bg turns brand |
| Blur slider | `filter: blur(Xpx)` on your video feed |
| "Flip again" | Transitions back to Matching (loop) |
| Report button | → Report/Block screen |
| Submit report | Dismiss and return to Matching |

---

## State Variables

```ts
type Screen = 'landing' | 'auth' | 'onboarding' | 'matching' | 'match_found' | 'active_call' | 'report';

interface AppState {
  screen: Screen;
  darkLanding: boolean;     // landing dark mode toggle
  micOn: boolean;
  camOn: boolean;
  chatOpen: boolean;
  menuOpen: boolean;
  friendsDrawer: boolean;
  settingsDrawer: boolean;
  blurLevel: number;        // 0–1
  partnerConnecting: boolean; // brief spinner over partner feed on flip
}
```

---

## Assets & Icons
- All icons are inline SVGs (Feather icon style, `stroke-width: 2.2`, `stroke-linecap: round`)
- Google OAuth logo: inline SVG with brand colors
- No external image assets — video feeds are `<video>` elements at runtime

---

## Files
| File | Description |
|------|-------------|
| `FaceFlip UX Redesign.dc.html` | Full interactive prototype — open in browser to see all screens |

---

## Implementation Notes
- Use WebRTC (`RTCPeerConnection`) for video streams; replace placeholder divs with `<video>` elements
- The `/app` shell should request camera + microphone permissions before the Matching screen
- "Flip again" ends the current peer connection and re-initiates signaling
- Premium gates (gender filter, HD quality) check subscription status on load
- Report submissions go to a moderation endpoint; the modal is purely client-side UI
