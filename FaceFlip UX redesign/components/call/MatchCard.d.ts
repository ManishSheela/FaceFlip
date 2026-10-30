/** Partner metadata chip shown in the top-left of the active call view. */
export interface MatchCardProps {
  name?: string;
  region?: string;
  interests?: string[];
  /** Dark mode (call screen) vs light mode (match-found screen) */
  dark?: boolean;
}
