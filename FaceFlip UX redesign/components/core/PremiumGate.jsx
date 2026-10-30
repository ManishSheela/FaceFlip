export function PremiumGate({ children, label = 'Premium only', description, onUpgrade }) {
  return React.createElement('div', { style: { position: 'relative' } }, [
    React.createElement('div', { key: 'c', style: { opacity: 0.4, pointerEvents: 'none', userSelect: 'none' } }, children),
    React.createElement('div', {
      key: 'lock',
      style: { position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }
    },
      React.createElement('div', {
        style: { display: 'flex', alignItems: 'center', gap: '7px', background: 'oklch(0.95 0.04 75)', border: '1px solid oklch(0.72 0.13 80)', borderRadius: '20px', padding: '7px 14px' }
      }, [
        React.createElement('div', { key: 'icon', style: { position: 'relative', width: '12px', height: '14px', borderRadius: '3px', border: '2px solid oklch(0.58 0.13 80)' } },
          React.createElement('div', { style: { position: 'absolute', top: '-5px', left: '1px', width: '8px', height: '7px', borderRadius: '50%', border: '2px solid oklch(0.58 0.13 80)' } })
        ),
        React.createElement('div', { key: 'lbl', style: { font: `700 11.5px 'Inter', sans-serif`, color: 'oklch(0.40 0.12 80)' } }, label),
      ])
    ),
    description && React.createElement('div', {
      key: 'desc',
      style: { marginTop: '10px', padding: '12px 14px', background: 'oklch(0.94 0.04 75)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }
    }, [
      React.createElement('div', { key: 'd', style: { font: `400 12.5px 'Inter', sans-serif`, color: 'oklch(0.40 0.08 75)' } }, description),
      onUpgrade && React.createElement('button', {
        key: 'u', onClick: onUpgrade,
        style: { font: `700 12px 'Inter', sans-serif`, padding: '7px 14px', borderRadius: '14px', background: 'oklch(0.72 0.13 80)', border: 'none', color: '#fff', cursor: 'pointer', whiteSpace: 'nowrap' }
      }, 'Unlock with Premium'),
    ]),
  ].filter(Boolean));
}
