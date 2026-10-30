export function VideoTile({ mode = 'full', label, live = false, muted = false, placeholder = true }) {
  const isPip = mode === 'pip';
  const w = isPip ? '150px' : '100%';
  const h = isPip ? '104px' : '100%';
  const r = isPip ? '10px' : '0';

  const corners = ['tl','tr','bl','br'].map(pos => {
    const styles = {
      position: 'absolute', width: '22px', height: '22px',
      ...(pos.includes('t') ? { top: '10px' } : { bottom: '10px' }),
      ...(pos.includes('l') ? { left: '10px' } : { right: '10px' }),
      borderTop:    pos.includes('t') ? '2px solid rgba(255,255,255,0.35)' : undefined,
      borderBottom: pos.includes('b') ? '2px solid rgba(255,255,255,0.35)' : undefined,
      borderLeft:   pos.includes('l') ? '2px solid rgba(255,255,255,0.35)' : undefined,
      borderRight:  pos.includes('r') ? '2px solid rgba(255,255,255,0.35)' : undefined,
    };
    return React.createElement('div', { key: pos, style: styles });
  });

  return React.createElement('div', {
    style: { position: 'relative', width: w, height: h, borderRadius: r, overflow: 'hidden',
      background: 'oklch(0.1 0.015 250)', border: isPip ? '1px solid oklch(0.35 0.02 250)' : 'none' }
  }, [
    placeholder && React.createElement('div', { key: 'bg', style: {
      position: 'absolute', inset: 0,
      background: 'repeating-linear-gradient(45deg,oklch(0.15 0.018 250) 0 14px,oklch(0.125 0.018 250) 14px 28px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }},
      React.createElement('div', { style: { font: `500 10px 'IBM Plex Mono', monospace`, color: 'oklch(0.42 0.02 250)', letterSpacing: '0.06em' } }, label || (isPip ? 'YOU' : 'PARTNER VIDEO FEED'))
    ),
    live && React.createElement('div', { key: 'live', style: {
      position: 'absolute', top: '8px', left: '8px', width: '6px', height: '6px',
      borderRadius: '50%', background: 'oklch(0.64 0.13 150)',
    }}),
    muted && React.createElement('div', { key: 'muted', style: {
      position: 'absolute', top: '8px', right: '8px', padding: '3px 7px',
      background: 'oklch(0 0 0 / 0.4)', borderRadius: '8px',
      font: `600 9px 'IBM Plex Mono', monospace`, color: '#fff', letterSpacing: '0.04em',
    }}, 'MUTED'),
    ...(!isPip ? corners : []),
  ].filter(Boolean));
}
