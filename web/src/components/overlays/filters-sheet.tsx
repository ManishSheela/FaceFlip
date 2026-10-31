"use client";

import Link from "next/link";
import { COPY, PREMIUM_BADGE, ROUTES, SHOW_ME_OPTIONS } from "@/constants";
import { useSession } from "@/context/session-provider";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { Sheet } from "@/components/ui/sheet";
import type { SelectOption } from "@/types";

type Quality = "Auto" | "HD";

const QUALITIES: Quality[] = ["Auto", "HD"];

function option<T extends string>(value: T, locked: boolean): SelectOption<T> {
	return { value, label: value, locked, badge: locked ? PREMIUM_BADGE : undefined };
}

interface FiltersSheetProps {
	applyLabel: string;
	onApply: () => void;
	onClose: () => void;
}

export function FiltersSheet({ applyLabel, onApply, onClose }: FiltersSheetProps) {
	const { isPremium, preferences, updatePreferences } = useSession();
	const quality: Quality = isPremium && preferences.hd ? "HD" : "Auto";

	return (
		<Sheet label={COPY.filters.title} onClose={onClose}>
			<div className="flex items-start justify-between gap-3">
				<div>
					<h2 className="m-0 text-[26px] font-extrabold tracking-[-0.03em]">
						{COPY.filters.title}
					</h2>
					<p className="m-0 mt-1 text-sm text-muted">{COPY.filters.subtitle}</p>
				</div>
				<button
					type="button"
					aria-label={COPY.chat.close}
					onClick={onClose}
					className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-canvas text-lg hover:bg-hover"
				>
					×
				</button>
			</div>

			<div className="mt-[22px]">
				<h3 className="m-0 text-sm font-bold">{COPY.filters.showMe}</h3>
				<p className="m-0 mb-2.5 mt-0.5 text-xs text-muted">{COPY.filters.showMeHint}</p>
				<Segmented
					tall
					label={COPY.filters.showMe}
					options={SHOW_ME_OPTIONS.map((value) => option(value, !isPremium && value !== "Everyone"))}
					value={preferences.showMe}
					onChange={(showMe) => updatePreferences({ showMe })}
				/>
			</div>

			<div className="mt-[22px]">
				<h3 className="m-0 text-sm font-bold">{COPY.filters.quality}</h3>
				<p className="m-0 mb-2.5 mt-0.5 text-xs text-muted">{COPY.filters.qualityHint}</p>
				<Segmented
					tall
					label={COPY.filters.quality}
					options={QUALITIES.map((value) => option(value, value === "HD" && !isPremium))}
					value={quality}
					onChange={(value) => updatePreferences({ hd: value === "HD" })}
				/>
			</div>

			{!isPremium && (
				<Link
					href={ROUTES.premium}
					className="mt-[22px] flex items-center justify-between gap-3 rounded-[20px] bg-brand px-[18px] py-4 hover:bg-brand-hover"
				>
					<span>
						<span className="block text-sm font-bold text-cream">{COPY.premium.unlock}</span>
						<span className="mt-0.5 block text-xs text-lime">{COPY.premium.from}</span>
					</span>
					<span className="whitespace-nowrap rounded-[14px] bg-lime px-3.5 py-2 text-[13px] font-extrabold text-brand">
						{COPY.landing.joinPremium}
					</span>
				</Link>
			)}

			<Button block className="mt-[22px]" onClick={onApply}>
				{applyLabel}
			</Button>
		</Sheet>
	);
}
