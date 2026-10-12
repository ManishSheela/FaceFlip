"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { ROUTES } from "@/constants";
import {
	AGE_CONFIRM_LABEL,
	AGE_CONFIRM_REQUIRED,
	LANDING_HERO,
} from "@/constants/landing";
import { loadAgeConfirmed, saveAgeConfirmed } from "@/lib/utils";
import { useSession } from "@/hooks/use-session";

export function AgeGate() {
	const router = useRouter();
	const { isAuthenticated } = useSession();
	const [ageConfirmed, setAgeConfirmed] = useState(false);
	const [showRequired, setShowRequired] = useState(false);

	useEffect(() => {
		setAgeConfirmed(loadAgeConfirmed());
	}, []);

	const confirm = (checked: boolean) => {
		setAgeConfirmed(checked);
		saveAgeConfirmed(checked);
		if (checked) setShowRequired(false);
	};

	const start = () => {
		if (!ageConfirmed) {
			setShowRequired(true);
			return;
		}
		router.push(isAuthenticated ? ROUTES.call : ROUTES.auth);
	};

	return (
		<div className="flex w-full max-w-[460px] flex-col gap-4">
			<button
				type="button"
				onClick={start}
				className="bg-brand-gradient flex h-14 w-full cursor-pointer items-center justify-center gap-2.5 rounded-pill border-none font-heading text-lg font-semibold text-white shadow-elev-cta transition-transform hover:-translate-y-0.5 active:translate-y-0"
			>
				{LANDING_HERO.cta}
				<ArrowRight className="h-5 w-5" strokeWidth={2.2} />
			</button>

			<label className="flex cursor-pointer items-center gap-3 text-sm">
				<input
					type="checkbox"
					checked={ageConfirmed}
					onChange={(event) => confirm(event.target.checked)}
					className="h-5 w-5 flex-none cursor-pointer rounded accent-[var(--color-accent)]"
				/>
				{AGE_CONFIRM_LABEL}
			</label>

			{showRequired && (
				<p role="alert" className="m-0 text-sm text-amber">
					{AGE_CONFIRM_REQUIRED}
				</p>
			)}
		</div>
	);
}
