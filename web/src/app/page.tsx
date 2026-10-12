import { Check } from "lucide-react";
import {
	LANDING_FEATURES,
	LANDING_FOOTER_NOTE,
	LANDING_HERO,
	LANDING_STEPS,
	LANDING_TRUST_POINTS,
} from "@/constants/landing";
import { HeroPreview } from "@/components/landing/hero-preview";
import { InfoCard } from "@/components/landing/info-card";
import { AgeGate } from "./_components/age-gate";

export default function HomePage() {
	return (
		<div className="relative flex flex-1 flex-col overflow-hidden">
			<div
				aria-hidden
				className="page-backdrop pointer-events-none absolute inset-x-0 top-0 h-[760px]"
			/>

			<section className="relative mx-auto grid w-full max-w-[1120px] animate-fade-slide-in items-center gap-14 px-5 py-14 lg:grid-cols-[1.05fr_1fr] lg:py-24">
				<div className="flex flex-col items-start gap-6">
					<span className="flex items-center gap-2 rounded-pill border border-divider bg-surface px-3.5 py-1.5 text-xs font-semibold shadow-elev-sm">
						<span className="h-2 w-2 rounded-full bg-green" />
						{LANDING_HERO.badge}
					</span>

					<h1 className="m-0 text-[clamp(44px,6.5vw,76px)] leading-[1.02] tracking-[-0.02em]">
						{LANDING_HERO.headlineStart}
						<br />
						<span className="text-gradient-brand">{LANDING_HERO.headlineAccent}</span>
					</h1>

					<p className="text-muted m-0 max-w-[480px] text-lg leading-relaxed">
						{LANDING_HERO.body}
					</p>

					<AgeGate />

					<ul className="m-0 flex list-none flex-wrap gap-x-5 gap-y-2 p-0">
						{LANDING_TRUST_POINTS.map((point) => (
							<li key={point} className="text-muted flex items-center gap-1.5 text-sm">
								<Check className="h-4 w-4 text-green" strokeWidth={2.4} />
								{point}
							</li>
						))}
					</ul>
				</div>

				<HeroPreview />
			</section>

			<section className="relative mx-auto w-full max-w-[1120px] px-5 pb-16">
				<h2 className="mb-8 text-center text-[clamp(28px,4vw,40px)]">How it works</h2>
				<div className="grid gap-5 md:grid-cols-3">
					{LANDING_STEPS.map((step, index) => (
						<InfoCard key={step.title} step={index + 1} {...step} />
					))}
				</div>
			</section>

			<section className="relative mx-auto w-full max-w-[1120px] px-5 pb-20">
				<h2 className="mb-8 text-center text-[clamp(28px,4vw,40px)]">
					Built for better conversations
				</h2>
				<div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
					{LANDING_FEATURES.map((feature) => (
						<InfoCard key={feature.title} {...feature} />
					))}
				</div>
			</section>

			<footer className="relative border-t border-divider px-5 py-8 text-center">
				<p className="text-muted m-0 text-sm">{LANDING_FOOTER_NOTE}</p>
			</footer>
		</div>
	);
}
