"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { COPY, PLANS, ROUTES } from "@/constants";
import { useSession } from "@/context/session-provider";
import { useToast } from "@/context/toast-provider";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type { Plan, PlanId } from "@/types";

interface PlanPickerProps {
	onContinueFree: () => void;
}

function PlanCard({
	plan,
	selected,
	onSelect,
}: {
	plan: Plan;
	selected: boolean;
	onSelect: () => void;
}) {
	return (
		<button
			type="button"
			aria-pressed={selected}
			onClick={onSelect}
			className={cn(
				"relative flex min-w-[190px] flex-1 flex-col gap-4 rounded-[22px] border-2 p-[22px] text-left transition-colors",
				selected
					? "border-lime bg-brand text-cream"
					: "border-line bg-canvas text-ink",
			)}
		>
			{plan.tag && (
				<span className="absolute -top-3 right-4 rounded-xl bg-lime px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.06em] text-brand">
					{plan.tag}
				</span>
			)}
			<span className={cn("text-sm font-bold", selected ? "text-lime" : "text-ink-soft")}>
				{plan.name}
			</span>
			<span className="flex items-baseline gap-1.5">
				<span className="text-[40px] font-extrabold tracking-[-0.04em]">{plan.price}</span>
				<span className={cn("text-[13px] font-medium", selected ? "text-lime" : "text-ink-soft")}>
					{plan.per}
				</span>
			</span>
			<span className={cn("h-px", selected ? "bg-cream/20" : "bg-edge")} />
			<ul className="m-0 flex list-none flex-col gap-[11px] p-0 text-[13px]">
				{plan.features.map((feature) => (
					<li key={feature} className="flex items-center gap-[9px]">
						<span
							className={cn(
								"flex h-[18px] w-[18px] flex-none items-center justify-center rounded-full text-[10px] font-extrabold",
								selected ? "bg-lime text-brand" : "bg-brand text-lime",
							)}
						>
							✓
						</span>
						{feature}
					</li>
				))}
			</ul>
		</button>
	);
}

export function PlanPicker({ onContinueFree }: PlanPickerProps) {
	const router = useRouter();
	const showToast = useToast();
	const { user, isPremium } = useSession();
	const [selectedId, setSelectedId] = useState<PlanId>("monthly");
	const selected = PLANS.find((plan) => plan.id === selectedId) ?? PLANS[0];

	const confirm = () => {
		if (!selected.paid) onContinueFree();
		else if (!user) router.push(`${ROUTES.login}?mode=signup`);
		else showToast(COPY.premium.unavailable);
	};

	return (
		<>
			<div className="flex flex-wrap gap-3.5">
				{PLANS.map((plan) => (
					<PlanCard
						key={plan.id}
						plan={plan}
						selected={plan.id === selectedId}
						onSelect={() => setSelectedId(plan.id)}
					/>
				))}
			</div>

			{isPremium ? (
				<div className="mt-[18px] flex h-[54px] items-center justify-center rounded-full bg-lime-tint font-bold text-brand">
					{COPY.premium.active}
				</div>
			) : (
				<div className="mt-[18px] flex justify-center">
					<Button className="px-10" onClick={confirm}>
						{selected.paid
							? COPY.premium.join(`${selected.price} ${selected.per}`)
							: COPY.premium.continueFree}
					</Button>
				</div>
			)}
		</>
	);
}
