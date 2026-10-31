"use client";

import { COPY, GUIDELINES, PERKS } from "@/constants";
import { Container } from "@/components/layout/container";
import { PlanPicker } from "@/components/premium/plan-picker";
import { SectionLabel } from "./section-label";

export function PerksAndPricing() {
	return (
		<section className="rounded-t-[40px] bg-cream px-5 py-12 text-ink sm:px-12 sm:py-[72px]">
			<Container className="flex flex-col gap-14 sm:gap-20">
				<div>
					<SectionLabel tone="brand">{COPY.landing.why}</SectionLabel>
					<h2 className="m-0 mt-3.5 text-[30px] font-extrabold leading-[1.05] tracking-[-0.04em] text-brand sm:text-[40px]">
						{COPY.landing.perksTitle}
					</h2>
					<ul className="m-0 mt-8 grid list-none grid-cols-[repeat(auto-fit,minmax(170px,1fr))] gap-3.5 p-0">
						{PERKS.map((perk) => (
							<li
								key={perk.title}
								className="flex min-h-[210px] flex-col justify-between gap-6 rounded-[28px] p-[22px]"
								style={{ background: perk.background }}
							>
								<span
									aria-hidden
									className="flex h-[52px] w-[52px] items-center justify-center rounded-full border-[3px] border-white bg-white text-[22px] font-extrabold text-[#14131a] shadow-[0_3px_8px_rgba(0,0,0,.1)]"
									style={{ transform: `rotate(${perk.rotate}deg)` }}
								>
									{perk.glyph}
								</span>
								<div>
									<h3 className="m-0 text-xl font-extrabold tracking-[-0.02em] text-[#14131a]">
										{perk.title}
									</h3>
									<p className="m-0 mt-1.5 text-sm leading-normal text-[#2b2a33]">
										{perk.body}
									</p>
								</div>
							</li>
						))}
					</ul>
				</div>

				<div>
					<SectionLabel tone="brand">{COPY.landing.pricing}</SectionLabel>
					<h2 className="m-0 mt-3.5 text-[30px] font-extrabold tracking-[-0.04em] text-brand sm:text-[40px]">
						{COPY.landing.pricingTitle}
					</h2>
					<p className="m-0 mb-7 mt-1.5 text-base text-ink-soft">{COPY.landing.pricingSub}</p>
					<PlanPicker onContinueFree={() => window.scrollTo({ top: 0, behavior: "smooth" })} />
				</div>

				<div>
					<SectionLabel tone="brand">{COPY.landing.guidelines}</SectionLabel>
					<h2 className="m-0 mt-3.5 text-[30px] font-extrabold tracking-[-0.04em] text-brand sm:text-[40px]">
						{COPY.landing.guidelinesTitle}
					</h2>
					<p className="m-0 mb-7 mt-1.5 text-base text-ink-soft">{COPY.landing.guidelinesSub}</p>
					<ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2">
						{GUIDELINES.map((rule) => (
							<li
								key={rule}
								className="flex items-center gap-3 rounded-[20px] bg-white px-5 py-4 text-base font-semibold text-ink"
							>
								<span aria-hidden className="text-brand">
									✦
								</span>
								{rule}
							</li>
						))}
					</ul>
				</div>
			</Container>
		</section>
	);
}
