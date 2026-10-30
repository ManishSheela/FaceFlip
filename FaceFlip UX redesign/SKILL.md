# FaceFlip Design System — Usage Skill

## What this design system is

A component library and token set derived from the FaceFlip hi-fi prototype. It covers the full product: warm-toned light shell (onboarding/marketing) and deep-navy dark shell (live video sessions).

**Prototype:** `FaceFlip UX Redesign.dc.html` — 14 interactive states, all in one `/app` shell route.

---

## When to use this system

Use FaceFlip DS for:
- Any new FaceFlip screen or flow
- Extending the matching/call experience
- Adding Premium upsell surfaces
- Building error or empty states

---

## File structure

```
styles.css                   ← imports all token files
tokens/
  colors.css                 ← --color-* custom properties
  typography.css             ← --font-*, --text-*, --weight-*, --leading-*, --tracking-*
  spacing.css                ← --space-*, --radius-*, --shadow-*
  animation.css              ← @keyframes + --duration-*, --ease-*, --anim-*
components/
  core/
    Button.jsx               ← 5 variants × 3 sizes
    Badge.jsx                ← 7 variants
    Toggle.jsx               ← on/off switch
    EmptyState.jsx           ← 5 error states
    PremiumGate.jsx          ← amber lock overlay
  call/
    VideoTile.jsx            ← full-bleed or PiP video surface
    ControlButton.jsx        ← circular dock button
    MatchCard.jsx            ← partner chip
guidelines/
  colors-primary.html
  colors-semantic.html
  colors-neutral.html
  type-scale.html
  spacing-radii.html
  brand-background.html
  brand-viewfinder.html
  brand-motion.html
ui_kits/faceflip/index.html  ← full component gallery
readme.md                    ← complete design decisions doc
```

---

## Token quick reference

### Colors
```css
/* CTAs */            var(--color-blue)          /* oklch(0.55 0.085 250) */
/* Selected state */  var(--color-blue-tint)     /* oklch(0.93 0.02 250) */
/* Online / add */    var(--color-green)          /* oklch(0.64 0.13 150) */
/* Premium / warn */  var(--color-amber)          /* oklch(0.72 0.13 80) */
/* End / mute */      var(--color-red)            /* oklch(0.52 0.06 25) */
/* Report */          var(--color-red-strong)     /* oklch(0.55 0.17 25) */
/* Page bg */         var(--color-bg)             /* oklch(0.955 0.006 75) */
/* Call bg */         var(--color-navy-deep)      /* oklch(0.16 0.025 250) */
```

### Typography
```css
/* Hero */    font: 900 clamp(36px,5vw,58px)/1.05 var(--font-headline); letter-spacing: -0.015em
/* Title */   font: 700 28px/1.2 var(--font-headline)
/* Body */    font: 400 14px/1.5 var(--font-body)
/* Mono */    font: 500 10px/1 var(--font-mono); letter-spacing: 0.14em; text-transform: uppercase
```

### Radii
```css
chips / badges    var(--radius-sm)    /* 6px */
cards / panels    var(--radius-md)    /* 10px */
modals / sheets   var(--radius-lg)    /* 14px */
pill CTAs         var(--radius-pill)  /* 40px */
circles / avatars var(--radius-full)  /* 9999px */
```

---

## Animated background (light screens)

Apply these three layers (in order) to any light-shell screen:

```html
<!-- 1. Drifting grid -->
<div style="position:absolute;inset:0;
  background:repeating-linear-gradient(0deg,transparent,transparent 39px,oklch(0.72 0.015 250 / 0.38) 40px),
             repeating-linear-gradient(90deg,transparent,transparent 39px,oklch(0.72 0.015 250 / 0.38) 40px);
  animation:ff-grid-drift 8s linear infinite"></div>

<!-- 2. Radial glow -->
<div style="position:absolute;inset:0;
  background:radial-gradient(ellipse 700px 500px at 50% 50%,oklch(0.82 0.12 250 / 0.65) 0%,transparent 68%);
  animation:ff-glow 5s ease-in-out infinite"></div>

<!-- 3. Orbiting blobs -->
<div style="position:absolute;top:50%;left:50%;width:0;height:0">
  <div style="position:absolute;width:120px;height:120px;border-radius:50%;
    background:radial-gradient(circle,oklch(0.72 0.12 250 / 0.5) 0%,transparent 70%);
    animation:ff-orbit1 14s linear infinite;transform-origin:0 0"></div>
  <div style="position:absolute;width:90px;height:90px;border-radius:50%;
    background:radial-gradient(circle,oklch(0.68 0.1 200 / 0.38) 0%,transparent 70%);
    animation:ff-orbit2 20s linear infinite;transform-origin:0 0"></div>
</div>
```

**Never** apply to dark (call/matching) screens.

---

## Viewfinder corners

The brand's single strongest visual signature. Apply to any surface with camera context:

```html
<div style="position:absolute;top:10px;left:10px;width:22px;height:22px;
  border-top:2px solid rgba(255,255,255,0.35);border-left:2px solid rgba(255,255,255,0.35)"></div>
<div style="position:absolute;top:10px;right:10px;width:22px;height:22px;
  border-top:2px solid rgba(255,255,255,0.35);border-right:2px solid rgba(255,255,255,0.35)"></div>
<div style="position:absolute;bottom:10px;left:10px;width:22px;height:22px;
  border-bottom:2px solid rgba(255,255,255,0.35);border-left:2px solid rgba(255,255,255,0.35)"></div>
<div style="position:absolute;bottom:10px;right:10px;width:22px;height:22px;
  border-bottom:2px solid rgba(255,255,255,0.35);border-right:2px solid rgba(255,255,255,0.35)"></div>
```

---

## Voice & copy rules

- Tone: **playful and direct**. Short sentences.
- CTA: "Let's flip →" not "Get Started". "Flip again" not "Next Match".
- Errors: first-person light humour. "They flipped away." / "You're early — or they're all late."
- Mono labels: CAPS only (`MIC ON`, `CAM OFF`, `04:12`). Never in body copy.
- Emoji: not used.

---

## State machine summary (for engineers)

| State | Route | Notes |
|---|---|---|
| Landing | `/` | Only true page load |
| Auth → Friends/History | `/app` | All internal state, no route changes |
| Permissions deferred | — | Requested only at Permission state, never earlier |
| "Flip again" | — | State transition back to Matching, not a page reload |
| Errors | — | Inline within current screen state |
