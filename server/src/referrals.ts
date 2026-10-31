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

// Called once for a brand-new account. Gives the new user and the inviter the reward.
// Returns false (and changes nothing) for unknown codes, self-referrals, accounts that
// were already referred, and inviters who reached the reward limit.
export async function applyReferral(newUserId: string, rawCode: unknown): Promise<boolean> {
  const code = normalizeReferralCode(rawCode);
  if (!code) return false;

  const [referrer, newUser] = await Promise.all([
    prisma.user.findUnique({ where: { referralCode: code } }),
    prisma.user.findUnique({ where: { id: newUserId } }),
  ]);
  if (!referrer || !newUser || referrer.id === newUser.id || newUser.referredById) return false;

  const rewarded = await prisma.user.count({ where: { referredById: referrer.id } });
  if (rewarded >= MAX_REWARDED_REFERRALS) return false;

  await prisma.$transaction([
    prisma.user.update({
      where: { id: newUser.id },
      data: { referredById: referrer.id, premiumUntil: extendPremium(newUser.premiumUntil) },
    }),
    prisma.user.update({
      where: { id: referrer.id },
      data: { premiumUntil: extendPremium(referrer.premiumUntil) },
    }),
  ]);
  return true;
}

export async function referralsJoined(userId: string): Promise<number> {
  return prisma.user.count({ where: { referredById: userId } });
}
