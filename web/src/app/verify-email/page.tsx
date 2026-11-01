"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { COPY, ROUTES } from "@/constants";
import { api } from "@/lib/api";
import { ScreenFrame } from "@/components/layout/screen-frame";
import { buttonClasses } from "@/components/ui/button";

interface VerifyEmailPageProps {
	searchParams: Promise<{ token?: string }>;
}

type Outcome = { state: "checking" } | { state: "done"; bonusHours: number } | { state: "failed" };

export default function VerifyEmailPage({ searchParams }: VerifyEmailPageProps) {
	const { token } = use(searchParams);
	const [outcome, setOutcome] = useState<Outcome>(token ? { state: "checking" } : { state: "failed" });

	useEffect(() => {
		if (!token) return;
		let cancelled = false;
		api.verifyEmail(token).then((result) => {
			if (cancelled) return;
			setOutcome(
				result?.ok
					? { state: "done", bonusHours: result.data.referralBonusHours }
					: { state: "failed" },
			);
		});
		return () => {
			cancelled = true;
		};
	}, [token]);

	return (
		<ScreenFrame>
			<div className="flex flex-1 items-center justify-center py-4">
				<div className="flex w-[420px] max-w-full flex-col gap-3.5 rounded-[28px] bg-white p-8 text-ink">
					<h1 className="m-0 text-[30px] font-extrabold tracking-[-0.03em]">
						{COPY.auth.verifyTitle}
					</h1>
					{outcome.state === "done" && (
						<>
							<p className="m-0 text-sm font-semibold">{COPY.auth.verifyDone}</p>
							{outcome.bonusHours > 0 && (
								<p className="m-0 text-sm text-muted">{COPY.auth.verifyBonus(outcome.bonusHours)}</p>
							)}
						</>
					)}
					{outcome.state === "failed" && (
						<p role="alert" className="m-0 text-sm font-medium text-danger">
							{COPY.auth.verifyFailed}
						</p>
					)}
					{outcome.state !== "checking" && (
						<Link href={ROUTES.home} className={buttonClasses({ block: true })}>
							{COPY.auth.goHome}
						</Link>
					)}
				</div>
			</div>
		</ScreenFrame>
	);
}
