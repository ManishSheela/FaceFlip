/** Circular control dock button with optional mono label underneath. */
export interface ControlButtonProps {
  /** Icon node (CSS shape, glyph, or text) */
  icon: React.ReactNode;
  /** Mono label shown below the button */
  label?: string;
  variant?: 'default' | 'primary' | 'destructive' | 'muted' | 'success';
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
  /** Toggled state — visual only (parent manages state) */
  active?: boolean;
}
