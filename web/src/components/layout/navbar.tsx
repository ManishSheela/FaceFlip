"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Moon, Sun } from "lucide-react";
import { APP_NAME, CHROMELESS_ROUTES, ROUTES } from "@/constants";
import { useSession, useSessionActions } from "@/hooks/use-session";
import { useTheme } from "@/hooks/use-theme";
import { getInitials } from "@/lib/utils";
import { LogoMark } from "@/components/icons/logo-mark";
import { SettingsDrawer } from "@/components/settings/settings-drawer";

const NAV_ICON_BUTTON =
	"relative flex h-9 w-9 flex-none cursor-pointer items-center justify-center rounded-full border border-divider bg-surface transition-colors hover:bg-neutral-100";

export function Navbar() {
	const router = useRouter();
	const pathname = usePathname();
	const { theme, toggleTheme } = useTheme();
	const { isAuthenticated, profileName } = useSession();
	const { signOut } = useSessionActions();
	const [settingsOpen, setSettingsOpen] = useState(false);

	if (CHROMELESS_ROUTES.includes(pathname)) return null;

	return (
		<>
			<header className="sticky top-0 z-30 flex h-16 flex-none items-center justify-between gap-2 border-b border-divider bg-bg/80 px-4 backdrop-blur-md sm:px-8">
				<button
					type="button"
					onClick={() => router.push(ROUTES.landing)}
					className="flex flex-none cursor-pointer items-center gap-3"
				>
					<span className="bg-brand-gradient flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-elev-cta">
						<LogoMark />
					</span>
					<span className="font-heading text-xl font-semibold leading-none tracking-[-0.01em]">
						{APP_NAME}
					</span>
				</button>

				<div className="flex flex-none items-center gap-2">
					<button
						type="button"
						aria-label="Toggle theme"
						onClick={toggleTheme}
						className={NAV_ICON_BUTTON}
					>
						{theme === "dark" ? (
							<Sun className="h-[15px] w-[15px]" strokeWidth={1.5} />
						) : (
							<Moon className="h-[15px] w-[15px]" strokeWidth={1.5} />
						)}
					</button>

					{isAuthenticated && (
						<>
							<button
								type="button"
								onClick={() => setSettingsOpen(true)}
								className="flex flex-none cursor-pointer items-center gap-2 overflow-hidden rounded-3xl border border-divider bg-surface py-[5px] pl-[6px] pr-[6px] sm:pr-3"
							>
								<span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-gradient-to-br from-accent to-[oklch(0.45_0.1_270)] font-heading text-[11px] font-black text-white">
									{getInitials(profileName)}
								</span>
								<span className="hidden text-xs font-semibold sm:inline">
									{profileName}
								</span>
							</button>

							<button
								type="button"
								onClick={() => void signOut()}
								className="hidden flex-none cursor-pointer rounded-pill border px-4 py-2 text-xs font-semibold sm:block"
								style={{
									borderColor: "oklch(0.65 0.1 25 / 0.3)",
									background: "oklch(0.65 0.1 25 / 0.06)",
									color: "oklch(0.48 0.1 25)",
								}}
							>
								Log out
							</button>
						</>
					)}
				</div>
			</header>
			<SettingsDrawer open={settingsOpen} onOpenChange={setSettingsOpen} />
		</>
	);
}
