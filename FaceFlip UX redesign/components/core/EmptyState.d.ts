/** Centred error / empty placeholder with icon, copy, and retry CTA. Used for all 5 edge-case states. */
export interface EmptyStateProps {
  /** Small icon node (CSS shape or text glyph) */
  icon?: React.ReactNode;
  heading: string;
  body?: string;
  primaryLabel?: string;
  onPrimary?: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
  /** Dark-mode variant (call/matching screens) */
  dark?: boolean;
}
