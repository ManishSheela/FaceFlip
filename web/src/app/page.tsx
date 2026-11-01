import { HowItWorks } from "@/components/landing/how-it-works";
import { LandingNav } from "@/components/landing/landing-nav";
import { ReferralSection } from "@/components/landing/referral-section";
import { VerifyBanner } from "@/components/landing/verify-banner";
import { PerksAndPricing } from "@/components/landing/perks-and-pricing";
import { StartCard } from "@/components/landing/start-card";
import { Container } from "@/components/layout/container";
import { Stickers } from "@/components/layout/stickers";
import Link from "next/link";
import { APP_NAME, COPY, ROUTES } from "@/constants";

export default function HomePage() {
	return (
		<div className="flex min-h-dvh flex-col bg-brand text-cream">
			<LandingNav />
			<VerifyBanner />
			<div className="overflow-hidden px-5 sm:px-12">
				<Container className="relative flex flex-col">
					<Stickers layout="scatter" />
					<div className="relative z-10 flex flex-1 flex-col">
						<div className="flex flex-1 flex-col items-center justify-center gap-7 pt-8 lg:min-h-[calc(100dvh-265px)] lg:flex-row lg:gap-12 lg:pt-0">
							<div className="flex flex-1 flex-col items-center gap-3.5 text-center lg:items-start lg:text-left">
								<h1 className="m-0 text-[52px] font-extrabold leading-[0.98] tracking-[-0.045em] text-cream sm:text-[68px] lg:text-[72px]">
									{COPY.landing.headline}
								</h1>
								<p className="relative z-[2] m-0 text-[22px] font-semibold leading-[1.4] text-lime">
									{COPY.landing.subline}
								</p>
							</div>
							<StartCard />
						</div>
					</div>
				</Container>
			</div>

			{/* <LiveSection /> (live hour, disabled) */}
			<ReferralSection />
			<HowItWorks />
			<PerksAndPricing />

			<footer className="bg-brand px-5 py-7 text-[13px] text-mint sm:px-12">
				<Container className="flex flex-wrap items-center justify-between gap-3">
					<span className="text-xl font-extrabold tracking-[-0.04em] text-cream">
						{APP_NAME}
						<span className="text-lime">.</span>
					</span>
					<span>{COPY.landing.footerNote}</span>
					<nav className="flex gap-4 font-semibold">
						<Link href={ROUTES.terms} className="hover:text-lime">
							{COPY.landing.terms}
						</Link>
						<Link href={ROUTES.privacy} className="hover:text-lime">
							{COPY.landing.privacy}
						</Link>
					</nav>
				</Container>
			</footer>
		</div>
	);
}
