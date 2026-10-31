"use client";

import Link from "next/link";
import { useState } from "react";
import { APP_NAME, COPY, PREMIUM_BADGE, ROUTES } from "@/constants";
import { useSession } from "@/context/session-provider";
import { Avatar } from "@/components/ui/avatar";
import { buttonClasses } from "@/components/ui/button";
import { FriendsIcon } from "@/components/icons";
import { Container } from "@/components/layout/container";
import { FriendsDrawer } from "@/components/overlays/friends-drawer";

const NAV_ITEM = "px-3 py-2 text-sm font-semibold text-cream";
const CHIP =
	"rounded-lg bg-lime px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.04em] text-brand";

export function LandingNav() {
	const { user, isPremium, signOut } = useSession();
	const [friendsOpen, setFriendsOpen] = useState(false);

	return (
		<header className="sticky top-0 z-30 bg-brand px-5 py-4 sm:px-12">
			<Container className="flex items-center justify-between">
				<span className="relative text-[19px] font-extrabold tracking-[-0.04em] text-cream sm:text-[22px]">
					{APP_NAME}
					<span className="relative text-lime">
						.
						{isPremium && (
							<span className="absolute left-1/2 top-[78%] flex -translate-x-1/2 flex-col items-center">
								<span className="h-3.5 w-0.5 bg-lime" />
								<span className={CHIP}>{PREMIUM_BADGE}</span>
							</span>
						)}
					</span>
				</span>

				<nav className="flex items-center gap-1.5 whitespace-nowrap">
					<button
						type="button"
						disabled={!isPremium}
						onClick={() => setFriendsOpen(true)}
						aria-label={COPY.landing.friends}
						className={`${NAV_ITEM} flex items-center gap-1.5 !px-2 disabled:opacity-60 sm:!px-3`}
					>
						<span className="sm:hidden">
							<FriendsIcon size={18} />
						</span>
						<span className="hidden sm:inline">{COPY.landing.friends}</span>
						{!isPremium && <span className={`${CHIP} hidden sm:inline`}>{PREMIUM_BADGE}</span>}
					</button>

					{user?.isAdmin && (
						<Link href={ROUTES.admin} className={NAV_ITEM}>
							Admin
						</Link>
					)}

					{!isPremium && (
						<Link
							href={ROUTES.premium}
							className={buttonClasses({ variant: "lime", size: "pill", className: "font-bold" })}
						>
							<span className="sm:hidden">{COPY.landing.joinPremiumShort}</span>
							<span className="hidden sm:inline">{COPY.landing.joinPremium}</span>
						</Link>
					)}

					{user ? (
						<div className="ml-1.5 flex items-center gap-3 text-sm">
							<Avatar name={user.name} />
							<button
								type="button"
								onClick={() => void signOut()}
								className="font-semibold text-cream hover:text-lime"
							>
								{COPY.landing.logout}
							</button>
						</div>
					) : (
						<Link
							href={ROUTES.login}
							className={buttonClasses({ variant: "cream", size: "pill" })}
						>
							<span className="sm:hidden">{COPY.landing.loginShort}</span>
						<span className="hidden sm:inline">{COPY.landing.login}</span>
						</Link>
					)}
				</nav>
			</Container>
			{friendsOpen && <FriendsDrawer onClose={() => setFriendsOpen(false)} />}
		</header>
	);
}
