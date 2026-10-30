/**
 * Primary action button — five variants, three sizes.
 * @startingPoint section="Core" subtitle="Button — 5 variants" viewport="700x120"
 */
export interface ButtonProps {
  /** Button text */
  label: string;
  /** Visual style */
  variant?: 'primary' | 'outline' | 'ghost' | 'destructive' | 'dark';
  /** Size preset */
  size?: 'sm' | 'md' | 'lg';
  /** Disabled state */
  disabled?: boolean;
  /** Click handler */
  onClick?: () => void;
  /** Stretch to container width */
  fullWidth?: boolean;
}
