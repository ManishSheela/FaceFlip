import { MAX_REWARDED_REFERRALS, REFERRAL_REWARD_HOURS } from "./config.ts";
import { prisma } from "./db.ts";

const HOUR_MS = 60 * 60 * 1000;
const CODE_PATTERN = /^[a-z0-9]{4,16}$/;

export function normalizeReferralCode(value: unknown): string | null {
  const code = typeof value === "string" ? value.trim().toLowerCase() : "";
  return CODE_PATTERN.test(code) ? code : null;
}

// Rewards stack: time is added after any Premium the user already has.
export function extendPremium(until: Date | null, now = new Date()): Date {
  const start = Math.max(now.getTime(), until?.getTime() ?? 0);
  return new Date(start + REFERRAL_REWARD_HOURS * HOUR_MS);
}

// Remembers who invited a brand-new account. Nothing is paid yet: the reward is given
// by grantReferralReward once the new user's email is verified.
export async function recordReferral(newUserId: string, rawCode: unknown): Promise<boolean> {
  const code = normalizeReferralCode(rawCode);
  if (!code) return false;

  const referrer = await prisma.user.findUnique({ where: { referralCode: code } });
  if (!referrer || referrer.id === newUserId) return false;

  const { count } = await prisma.user.updateMany({
    where: { id: newUserId, referredById: null },
    data: { referredById: referrer.id },
  });
  return count === 1;
}

// Pays the reward to both people, once, when the invited user has a verified email.
// Does nothing for unverified users, unreferred users, or inviters at the reward limit.
export async function grantReferralReward(userId: string): Promise<boolean> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user?.emailVerifiedAt || !user.referredById || user.referralRewardedAt) return false;

  const referrer = await prisma.user.findUnique({ where: { id: user.referredById } });
  if (!referrer) return false;
  if ((await referralsJoined(referrer.id)) >= MAX_REWARDED_REFERRALS) return false;

  const { count } = await prisma.user.updateMany({
    where: { id: user.id, referralRewardedAt: null },
    data: { referralRewardedAt: new Date(), premiumUntil: extendPremium(user.premiumUntil) },
  });
  if (count !== 1) return false;

  await prisma.user.update({
    where: { id: referrer.id },
    data: { premiumUntil: extendPremium(referrer.premiumUntil) },
  });
  return true;
}

export async function markEmailVerified(userId: string): Promise<void> {
  await prisma.user.updateMany({
    where: { id: userId, emailVerifiedAt: null },
    data: { emailVerifiedAt: new Date() },
  });
}

// Friends who joined and verified, i.e. who have been rewarded.
export async function referralsJoined(userId: string): Promise<number> {
  return prisma.user.count({ where: { referredById: userId, referralRewardedAt: { not: null } } });
}
