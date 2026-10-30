export function MatchCard({ name, region, interests = [], dark = true }) {
  const bg   = dark ? 'oklch(0 0 0 / 0.32)' : '#fff';
  const text  = dark ? '#fff' : 'oklch(0.22 0.012 260)';
  const sub   = dark ? 'oklch(0.85 0.01 250)' : 'oklch(0.45 0.012 260)';
  const tagBg = dark ? 'oklch(0.3 0.06 150 / 0.55)' : 'oklch(0.94 0.04 150)';
  const tagTx = dark ? 'oklch(0.82 0.06 150)' : 'oklch(0.38 0.10 150)';

  return React.createElement('div', {
    style: { display: 'inline-flex', alignItems: 'center', gap: '8px', background: bg, backdropFilter: 'blur(6px)', padding: '7px 14px 7px 8px', borderRadius: '20px' }
  }, [
    React.createElement('div', { key: 'av', style: { width: '24px', height: '24px', borderRadius: '50%', background: 'oklch(0.4 0.02 250)', flexShrink: 0 } }),
    name && React.createElement('div', { key: 'n', style: { font: `600 12.5px 'Inter', sans-serif`, color: text } }, region ? `${name} · ${region}` : name),
    ...interests.slice(0, 2).map((t, i) =>
      React.createElement('div', { key: i, style: { font: `500 10.5px 'Inter', sans-serif`, color: tagTx, background: tagBg, padding: '3px 8px', borderRadius: '10px' } }, t)
    ),
  ]);
}
