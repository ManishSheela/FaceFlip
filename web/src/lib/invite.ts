import { COPY } from "@/constants";
import { referralLink } from "@/lib/referral";
import type { Referral } from "@/types";

// Shares the invite link with the native share sheet, or copies it where that isn't available.
// Signed-in users share their referral link so both people get the Premium reward.
export async function shareInvite(referral?: Referral): Promise<"shared" | "copied" | "failed"> {
	const url = referral ? referralLink(referral.code) : window.location.origin;
	const text = referral
		? COPY.chat.inviteReferralText(referral.rewardHours)
		: COPY.chat.inviteText;
	try {
		if (navigator.share) {
			await navigator.share({ text, url });
			return "shared";
		}
		await navigator.clipboard.writeText(url);
		return "copied";
	} catch {
		return "failed";
	}
}
