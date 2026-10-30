export function ControlButton({ icon, label, variant = 'default', size = 'md', onClick, active = true }) {
  const sizes = { sm: 40, md: 48, lg: 68 };
  const dim = sizes[size];
  const variants = {
    default:     'oklch(0.28 0.015 250)',
    primary:     'oklch(0.55 0.085 250)',
    destructive: 'oklch(0.52 0.06 25)',
    muted:       'oklch(0.52 0.06 25)',
    success:     'oklch(0.28 0.03 150)',
  };
  return React.createElement('div', { style: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px' } }, [
    React.createElement('button', {
      key: 'btn', onClick,
      style: {
        width: `${dim}px`, height: `${dim}px`, borderRadius: '50%',
        background: variants[variant], border: 'none', cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        position: 'relative', transition: 'transform 100ms',
        boxShadow: variant === 'primary' ? '0 0 0 4px oklch(0.55 0.085 250 / 0.25)' : undefined,
      },
      onMouseDown: e => { e.currentTarget.style.transform = 'scale(0.92)'; },
      onMouseUp:   e => { e.currentTarget.style.transform = ''; },
    }, icon),
    label && React.createElement('div', {
      key: 'lbl',
      style: { font: `500 9px 'IBM Plex Mono', monospace`, color: 'oklch(0.7 0.01 250)', letterSpacing: '0.04em' }
    }, label),
  ]);
}
