import {
  GENDERS,
  MAX_REWARDED_REFERRALS,
  REFERRAL_REWARD_HOURS,
  SHOW_ME_OPTIONS,
} from "./config.ts";
import type { Gender, ShowMe, User } from "./generated/prisma/client.ts";

export type PublicGender = (typeof GENDERS)[number];
export type PublicShowMe = (typeof SHOW_ME_OPTIONS)[number];

const GENDER_TO_DB: Record<PublicGender, Gender> = {
  Male: "MALE",
  Female: "FEMALE",
  Couple: "COUPLE",
};

const SHOW_ME_TO_DB: Record<PublicShowMe, ShowMe> = {
  Everyone: "EVERYONE",
  Women: "WOMEN",
  Men: "MEN",
};

function reverse<K extends string, V extends string>(map: Record<K, V>): Record<V, K> {
  return Object.fromEntries(
    Object.entries(map).map(([key, value]) => [value, key]),
  ) as Record<V, K>;
}

const GENDER_FROM_DB = reverse(GENDER_TO_DB);
const SHOW_ME_FROM_DB = reverse(SHOW_ME_TO_DB);

export const SEEK_GENDER: Record<PublicShowMe, PublicGender | null> = {
  Everyone: null,
  Women: "Female",
  Men: "Male",
};

export function isGender(value: unknown): value is PublicGender {
  return GENDERS.includes(value as PublicGender);
}

export function isShowMe(value: unknown): value is PublicShowMe {
  return SHOW_ME_OPTIONS.includes(value as PublicShowMe);
}

export function isPremium(user: Pick<User, "premiumUntil">): boolean {
  return Boolean(user.premiumUntil && user.premiumUntil > new Date());
}

function premiumHoursLeft(user: Pick<User, "premiumUntil">): number {
  if (!user.premiumUntil) return 0;
  return Math.max(0, Math.ceil((user.premiumUntil.getTime() - Date.now()) / 3_600_000));
}

export function toPublicUser(user: User, referralsJoined = 0) {
  return {
    id: user.id,
    name: user.name,
    gender: GENDER_FROM_DB[user.gender],
    showMe: SHOW_ME_FROM_DB[user.showMe],
    hd: user.hd,
    premium: isPremium(user),
    isAdmin: user.isAdmin,
    emailVerified: user.emailVerifiedAt !== null,
    premiumHoursLeft: premiumHoursLeft(user),
    referral: {
      code: user.referralCode,
      rewardHours: REFERRAL_REWARD_HOURS,
      joined: referralsJoined,
      limit: MAX_REWARDED_REFERRALS,
    },
  };
}

interface ProfilePatch {
  gender?: unknown;
  showMe?: unknown;
  hd?: unknown;
}

type ProfileUpdate = { gender?: Gender; showMe?: ShowMe; hd?: boolean };

export function buildProfileUpdate(
  user: User,
  patch: ProfilePatch,
): { data: ProfileUpdate } | { error: "invalid" | "premium" } {
  const data: ProfileUpdate = {};
  const premium = isPremium(user);

  if (patch.gender !== undefined) {
    if (!isGender(patch.gender)) return { error: "invalid" };
    data.gender = GENDER_TO_DB[patch.gender];
  }
  if (patch.showMe !== undefined) {
    if (!isShowMe(patch.showMe)) return { error: "invalid" };
    if (patch.showMe !== "Everyone" && !premium) return { error: "premium" };
    data.showMe = SHOW_ME_TO_DB[patch.showMe];
  }
  if (patch.hd !== undefined) {
    if (typeof patch.hd !== "boolean") return { error: "invalid" };
    if (patch.hd && !premium) return { error: "premium" };
    data.hd = patch.hd;
  }

  return Object.keys(data).length ? { data } : { error: "invalid" };
}
