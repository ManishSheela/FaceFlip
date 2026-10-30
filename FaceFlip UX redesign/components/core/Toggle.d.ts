/** Sliding on/off switch — used for camera-on preference, block-user toggle. */
export interface ToggleProps {
  on?: boolean;
  onChange?: () => void;
  disabled?: boolean;
}
