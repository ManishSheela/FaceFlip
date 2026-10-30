export function Button({ label, variant = 'primary', size = 'md', disabled = false, onClick, fullWidth = false }) {
  const base = {
    fontFamily: "'Inter', sans-serif",
    fontWeight: 700,
    border: 'none',
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.45 : 1,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'filter 150ms, transform 100ms',
    width: fullWidth ? '100%' : undefined,
    letterSpacing: '0.01em',
    textDecoration: 'none',
  };
  const sizes = {
    sm: { padding: '8px 16px', fontSize: '12px', borderRadius: '20px' },
    md: { padding: '13px 28px', fontSize: '14px', borderRadius: '8px' },
    lg: { padding: '18px 48px', fontSize: '16px', borderRadius: '40px' },
  };
  const variants = {
    primary:     { background: 'oklch(0.55 0.085 250)', color: '#fff', boxShadow: '0 8px 24px oklch(0.55 0.085 250 / 0.28)' },
    outline:     { background: '#fff', color: 'oklch(0.22 0.012 260)', border: '1.5px solid oklch(0.8 0.006 75)' },
    ghost:       { background: 'transparent', color: 'oklch(0.45 0.012 260)', border: '1px solid oklch(0.82 0.006 75)' },
    destructive: { background: 'oklch(0.52 0.06 25)', color: '#fff' },
    dark:        { background: 'oklch(0.28 0.02 250)', color: '#fff', border: '1px solid oklch(0.35 0.02 250)' },
  };
  return React.createElement('button', {
    style: { ...base, ...sizes[size], ...variants[variant] },
    disabled,
    onClick,
    onMouseEnter: e => { if (!disabled) e.currentTarget.style.filter = 'brightness(0.92)'; },
    onMouseLeave: e => { e.currentTarget.style.filter = ''; },
    onMouseDown:  e => { e.currentTarget.style.transform = 'scale(0.97)'; },
    onMouseUp:    e => { e.currentTarget.style.transform = ''; },
  }, label);
}
