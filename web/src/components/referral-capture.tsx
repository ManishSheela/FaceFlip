"use client";

import { useEffect } from "react";
import { COPY } from "@/constants";
import { useToast } from "@/context/toast-provider";
import { storeReferral } from "@/lib/referral";

// Picks up ?ref=CODE from an invite link (kept until the visitor signs up) and
// ?referral=HOURS after a Google sign-up that earned the reward.
export function ReferralCapture() {
	const showToast = useToast();

	useEffect(() => {
		const params = new URLSearchParams(window.location.search);
		const ref = params.get("ref");
		const earned = Number(params.get("referral"));
		if (!ref && !earned) return;

		if (ref && /^[a-z0-9]{4,16}$/i.test(ref)) storeReferral(ref);
		if (earned > 0) showToast(COPY.landing.referralEarned(earned));

		params.delete("ref");
		params.delete("referral");
		const query = params.toString();
		window.history.replaceState(null, "", window.location.pathname + (query ? `?${query}` : ""));
	}, [showToast]);

	return null;
}
