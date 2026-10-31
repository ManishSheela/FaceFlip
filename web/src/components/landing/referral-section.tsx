"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { COPY, ROUTES } from "@/constants";
import { useSession } from "@/context/session-provider";
import { useToast } from "@/context/toast-provider";
import { getStoredReferral, referralLink } from "@/lib/referral";
import { shareInvite } from "@/lib/invite";
import { Button, buttonClasses } from "@/components/ui/button";
import { Container } from "@/components/layout/container";

// The reward is always shown in hours, using the value the server reports.
const DEFAULT_REWARD_HOURS = 48;

export function ReferralSection() {
	const { user, status } = useSession();
	const showToast = useToast();
	const [invited, setInvited] = useState(false);

	useEffect(() => {
		setInvited(getStoredReferral() !== null);
	}, []);

	if (status === "loading") return null;

	const hours = user?.referral.rewardHours ?? DEFAULT_REWARD_HOURS;

	const copy = async () => {
		if (!user) return;
		try {
			await navigator.clipboard.writeText(referralLink(user.referral.code));
			showToast(COPY.landing.referralCopied);
		} catch {
			showToast(COPY.toasts.saveFailed);
		}
	};

	const share = async () => {
		if (!user) return;
		if ((await shareInvite(user.referral)) === "copied") showToast(COPY.landing.referralCopied);
	};

	return (
		<section className="bg-brand px-5 pb-4 sm:px-12">
			<Container>
				<div className="flex flex-col gap-5 rounded-[28px] bg-white/10 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
					<div className="max-w-[560px]">
						<p className="m-0 text-base font-extrabold tracking-[-0.02em] text-cream sm:text-xl">
							{!user && invited ? COPY.landing.referralInvited(hours) : COPY.landing.referralTitle(hours)}
						</p>
						<p className="m-0 mt-1 text-[13px] leading-snug text-mint sm:text-sm">
							{user ? COPY.landing.referralBlurb(hours) : COPY.landing.referralGuestBlurb(hours)}
						</p>
					</div>

					{user ? (
						<div className="flex w-full flex-col gap-3 lg:w-[400px]">
							<input
								readOnly
								value={referralLink(user.referral.code)}
								aria-label={COPY.landing.referralCopy}
								onFocus={(event) => event.currentTarget.select()}
								className="h-11 w-full rounded-full bg-white px-5 text-[13px] text-ink outline-none"
							/>
							<div className="flex gap-2">
								<Button variant="lime" size="md" className="flex-1 text-sm" onClick={() => void copy()}>
									{COPY.landing.referralCopy}
								</Button>
								<Button variant="cream" size="md" className="flex-1 text-sm" onClick={() => void share()}>
									{COPY.landing.referralShare}
								</Button>
							</div>
							<p className="m-0 text-xs font-semibold text-mint">
								{COPY.landing.referralJoined(user.referral.joined, user.referral.limit)}
								{user.premium && ` · ${COPY.landing.referralPremiumLeft(user.premiumHoursLeft)}`}
							</p>
						</div>
					) : (
						<Link
							href={ROUTES.login}
							className={buttonClasses({ variant: "lime", size: "md", className: "px-5 text-sm" })}
						>
							{COPY.landing.referralSignUp}
						</Link>
					)}
				</div>
			</Container>
		</section>
	);
}
