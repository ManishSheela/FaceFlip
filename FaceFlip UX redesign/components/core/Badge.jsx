export function Badge({ label, variant = 'neutral', size = 'md' }) {
  const base = {
    fontFamily: "'Inter', sans-serif",
    fontWeight: 600,
    display: 'inline-flex',
    alignItems: 'center',
    borderRadius: '9999px',
    whiteSpace: 'nowrap',
  };
  const sizes = {
    sm: { fontSize: '10px', padding: '3px 8px' },
    md: { fontSize: '12px', padding: '5px 12px' },
    lg: { fontSize: '13px', padding: '7px 14px' },
  };
  const variants = {
    neutral:   { background: '#fff', color: 'oklch(0.45 0.012 260)', border: '1px solid oklch(0.82 0.006 75)' },
    active:    { background: 'oklch(0.93 0.02 250)', color: 'oklch(0.35 0.09 250)', border: '1px solid oklch(0.55 0.085 250)' },
    premium:   { background: 'oklch(0.94 0.05 80)', color: 'oklch(0.40 0.12 80)', border: '1px solid oklch(0.72 0.13 80)' },
    success:   { background: 'oklch(0.94 0.04 150)', color: 'oklch(0.38 0.10 150)', border: '1px solid oklch(0.64 0.13 150)' },
    error:     { background: 'oklch(0.94 0.04 25)', color: 'oklch(0.45 0.13 25)', border: '1px solid oklch(0.52 0.06 25)' },
    dark:      { background: 'oklch(0.28 0.02 250)', color: 'oklch(0.85 0.01 250)', border: 'none' },
    mono:      { background: 'oklch(0.93 0.006 75)', color: 'oklch(0.45 0.012 260)', fontFamily: "'IBM Plex Mono', monospace", letterSpacing: '0.06em' },
  };
  return React.createElement('div', { style: { ...base, ...sizes[size], ...variants[variant] } }, label);
}
