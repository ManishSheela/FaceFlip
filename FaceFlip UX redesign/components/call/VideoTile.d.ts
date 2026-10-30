/** Full-bleed or PiP video surface with viewfinder corners, live indicator, mute badge. */
export interface VideoTileProps {
  /** 'full' fills its container; 'pip' renders at fixed 150×104 px */
  mode?: 'full' | 'pip';
  /** Override the placeholder label */
  label?: string;
  /** Shows a green live dot top-left */
  live?: boolean;
  /** Shows a MUTED badge top-right */
  muted?: boolean;
  /** Render the diagonal-stripe placeholder texture */
  placeholder?: boolean;
}
