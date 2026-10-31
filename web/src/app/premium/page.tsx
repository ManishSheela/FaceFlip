"use client";

import { useRouter } from "next/navigation";
import { COPY, ROUTES } from "@/constants";
import { BackLink } from "@/components/layout/back-link";
import { ScreenFrame } from "@/components/layout/screen-frame";
import { PlanPicker } from "@/components/premium/plan-picker";

export default function PremiumPage() {
	const router = useRouter();

	const goBack = () => {
		if (window.history.length > 1) router.back();
		else router.push(ROUTES.home);
	};

	return (
		<ScreenFrame>
			<BackLink onClick={goBack} />
			<div className="flex flex-1 items-center justify-center py-4">
				<div className="w-[860px] max-w-full rounded-[28px] bg-white p-8 text-ink">
					<h1 className="m-0 text-[30px] font-extrabold tracking-[-0.03em]">
						{COPY.premium.title}
					</h1>
					<p className="m-0 mb-[22px] mt-1.5 text-sm text-muted">{COPY.premium.subtitle}</p>
					<PlanPicker onContinueFree={goBack} />
				</div>
			</div>
		</ScreenFrame>
	);
}
