export function EmptyState({ icon, heading, body, primaryLabel, onPrimary, secondaryLabel, onSecondary, dark = false }) {
  const text = dark ? '#fff' : 'oklch(0.22 0.012 260)';
  const sub  = dark ? 'oklch(0.65 0.02 250)' : 'oklch(0.48 0.012 260)';
  return React.createElement('div', {
    style: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px', maxWidth: '320px', textAlign: 'center', padding: '32px 16px' }
  }, [
    icon && React.createElement('div', { key: 'icon', style: { marginBottom: '2px' } }, icon),
    React.createElement('div', { key: 'h', style: { font: `900 20px/1.2 'Archivo', sans-serif`, color: text } }, heading),
    body && React.createElement('div', { key: 'b', style: { font: `400 13.5px/1.55 'Inter', sans-serif`, color: sub } }, body),
    primaryLabel && React.createElement('button', {
      key: 'p', onClick: onPrimary,
      style: { marginTop: '6px', padding: '12px 28px', borderRadius: '22px', background: 'oklch(0.55 0.085 250)', border: 'none', color: '#fff', font: `700 13px 'Inter', sans-serif`, cursor: 'pointer' }
    }, primaryLabel),
    secondaryLabel && React.createElement('a', {
      key: 's', href: '#', onClick: e => { e.preventDefault(); onSecondary?.(); },
      style: { font: `600 12.5px 'Inter', sans-serif`, color: 'oklch(0.55 0.085 250)' }
    }, secondaryLabel),
  ].filter(Boolean));
}
