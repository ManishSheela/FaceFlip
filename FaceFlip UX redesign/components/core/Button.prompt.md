Renders a FaceFlip action button in one of five variants (primary, outline, ghost, destructive, dark) and three sizes (sm, md, lg).

```jsx
<Button label="Let's flip →" variant="primary" size="lg" />
<Button label="Continue as Guest" variant="primary" size="md" fullWidth />
<Button label="Cancel" variant="ghost" size="sm" />
<Button label="Submit report" variant="destructive" size="md" fullWidth />
<Button label="Cancel" variant="dark" size="sm" />
```

- `primary` — blue fill + glow shadow; main CTAs
- `outline` — white fill, gray border; secondary actions on light bg
- `ghost` — transparent, gray border; cancel / dismiss on light bg
- `destructive` — red fill; report submit, irreversible actions
- `dark` — navy fill; secondary actions on dark (call) screen
- `size="lg"` uses `border-radius: 40px` (pill shape) — used for the "Start Flipping" hero CTA
