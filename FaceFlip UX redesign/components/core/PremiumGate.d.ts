/** Amber lock overlay that wraps any gated feature. Dims the child and shows the upgrade prompt. */
export interface PremiumGateProps {
  children: React.ReactNode;
  label?: string;
  /** Shown below the locked content with an upgrade CTA */
  description?: string;
  onUpgrade?: () => void;
}
