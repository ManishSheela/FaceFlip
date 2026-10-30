export function Toggle({ on = false, onChange, disabled = false }) {
  const track = {
    width: '44px', height: '24px', borderRadius: '12px',
    background: on ? 'oklch(0.55 0.085 250)' : 'oklch(0.82 0.006 75)',
    position: 'relative', cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.45 : 1, transition: 'background 200ms', flexShrink: 0,
    border: 'none',
  };
  const knob = {
    position: 'absolute', top: '2px',
    left: on ? '22px' : '2px',
    width: '20px', height: '20px', borderRadius: '50%',
    background: '#fff', transition: 'left 200ms',
  };
  return React.createElement('button', { style: track, onClick: disabled ? undefined : onChange, role: 'switch', 'aria-checked': on },
    React.createElement('div', { style: knob })
  );
}
