import { COPY, STEPS } from "@/constants";
import { Container } from "@/components/layout/container";
import { SectionLabel } from "./section-label";

export function HowItWorks() {
	return (
		<section className="bg-brand px-5 py-12 sm:px-12 sm:py-[72px]">
			<Container>
				<SectionLabel tone="lime">{COPY.landing.howItWorks}</SectionLabel>
				<h2 className="m-0 mt-3.5 max-w-[560px] text-[30px] font-extrabold leading-[1.05] tracking-[-0.04em] text-cream sm:text-[40px]">
					{COPY.landing.stepsTitle}
				</h2>
				<ol className="m-0 mt-9 grid list-none grid-cols-[repeat(auto-fit,minmax(230px,1fr))] gap-7 p-0">
					{STEPS.map((step, index) => (
						<li key={step.title} className="border-t-2 border-lime pt-[18px]">
							<span className="block text-[64px] font-extrabold leading-none tracking-[-0.05em] text-lime">
								0{index + 1}
							</span>
							<h3 className="m-0 mt-3.5 text-[22px] font-extrabold tracking-[-0.02em] text-cream">
								{step.title}
							</h3>
							<p className="m-0 mt-2 text-[15px] leading-[1.55] text-mint">{step.body}</p>
						</li>
					))}
				</ol>
			</Container>
		</section>
	);
}
