"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { COPY, GENDERS, ROUTES } from "@/constants";
import { useSession } from "@/context/session-provider";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { OnlineBadge } from "@/components/landing/online-badge";
import { FiltersSheet } from "@/components/overlays/filters-sheet";

export function StartCard() {
	const router = useRouter();
	const { preferences, setAgeConfirmed, updatePreferences } = useSession();
	const [filtersOpen, setFiltersOpen] = useState(false);

	const start = () => {
		setAgeConfirmed(true);
		router.push(ROUTES.chat);
	};

	return (
		<section className="relative z-[1] flex w-full min-w-0 flex-col gap-5 rounded-[28px] border border-line bg-white p-8 text-left text-ink lg:w-[400px] lg:flex-none">
			<OnlineBadge />
			<h2 className="-mt-2 m-0 text-[26px] font-extrabold leading-[1.05] tracking-[-0.035em]">
				{COPY.landing.cardTitle}
			</h2>

			<div>
				<p className="m-0 mb-2 text-[13px] font-medium text-muted">{COPY.landing.iAm}</p>
				<Segmented
					label={COPY.landing.iAm}
					options={GENDERS.map((value) => ({ value, label: value }))}
					value={preferences.gender}
					onChange={(gender) => updatePreferences({ gender })}
				/>
			</div>

			<button
				type="button"
				onClick={() => setFiltersOpen(true)}
				className="flex h-12 items-center justify-between rounded-3xl border border-edge bg-canvas px-[18px] text-sm font-semibold hover:bg-hover"
			>
				<span>{COPY.landing.filters}</span>
				<span>{preferences.showMe} ›</span>
			</button>

			<Button block onClick={start}>
				{COPY.landing.start}
			</Button>
			<p className="m-0 text-center text-xs leading-normal text-muted">
				{COPY.landing.consent}
			</p>

			{filtersOpen && (
				<FiltersSheet
					applyLabel={COPY.filters.save}
					onApply={() => setFiltersOpen(false)}
					onClose={() => setFiltersOpen(false)}
				/>
			)}
		</section>
	);
}
