"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { APP_NAME, ROUTES } from "@/constants";
import { useSession } from "@/context/session-provider";
import { adminApi, type AdminOverview } from "@/lib/admin-api";
import { BanList } from "@/components/admin/ban-list";
import { ReportQueue } from "@/components/admin/report-queue";
import { StatsBar } from "@/components/admin/stats-bar";
import { buttonClasses } from "@/components/ui/button";

type Tab = "reports" | "bans";

const REFRESH_MS = 30_000;

function Dashboard() {
	const [tab, setTab] = useState<Tab>("reports");
	const [data, setData] = useState<AdminOverview | null>(null);
	const [error, setError] = useState<string | null>(null);

	const refresh = useCallback(async () => {
		const next = await adminApi.overview();
		setError(next ? null : "Couldn't load data from the server.");
		if (next) setData(next);
	}, []);

	// One request on load, then every 30 seconds while the tab is visible.
	useEffect(() => {
		void refresh();
		const timer = window.setInterval(() => {
			if (!document.hidden) void refresh();
		}, REFRESH_MS);
		return () => window.clearInterval(timer);
	}, [refresh]);

	const stats = data?.stats ?? null;
	const subjects = data?.subjects ?? null;
	const bans = data?.bans ?? null;

	const tabClass = (value: Tab) =>
		`rounded-full px-4 py-2 text-sm font-bold ${
			tab === value ? "bg-lime text-brand" : "text-cream hover:bg-white/10"
		}`;

	return (
		<div className="flex flex-col gap-5">
			<StatsBar stats={stats} />

			<div className="flex items-center gap-2">
				<button type="button" className={tabClass("reports")} onClick={() => setTab("reports")}>
					Reports{stats ? ` (${stats.openReports})` : ""}
				</button>
				<button type="button" className={tabClass("bans")} onClick={() => setTab("bans")}>
					Bans{stats ? ` (${stats.activeBans})` : ""}
				</button>
			</div>

			{error && (
				<p role="alert" className="m-0 rounded-2xl bg-danger/20 px-4 py-3 text-sm font-semibold text-cream">
					{error}
				</p>
			)}

			{tab === "reports" ? (
				<ReportQueue subjects={subjects} onChanged={() => void refresh()} onError={setError} />
			) : (
				<BanList bans={bans} onChanged={() => void refresh()} onError={setError} />
			)}
		</div>
	);
}

export default function AdminPage() {
	const { user, status } = useSession();

	return (
		<div className="min-h-dvh bg-brand px-5 py-6 text-cream sm:px-12">
			<div className="mx-auto flex max-w-[960px] flex-col gap-5">
				<header className="flex items-center justify-between">
					<h1 className="m-0 text-[22px] font-extrabold tracking-[-0.04em]">
						{APP_NAME}
						<span className="text-lime">.</span> <span className="text-base font-semibold text-mint">admin</span>
					</h1>
					<Link href={ROUTES.home} className="text-sm font-semibold text-lime hover:underline">
						← Back to site
					</Link>
				</header>

				{status === "loading" ? null : user?.isAdmin ? (
					<Dashboard />
				) : (
					<div className="rounded-2xl bg-white p-8 text-center text-ink">
						<p className="m-0 text-lg font-extrabold">Admins only</p>
						<p className="m-0 mt-1.5 text-sm text-muted">
							{user ? "This account doesn't have admin access." : "Log in with an admin account to continue."}
						</p>
						{!user && (
							<Link href={ROUTES.login} className={buttonClasses({ className: "mt-4" })}>
								Log in
							</Link>
						)}
					</div>
				)}
			</div>
		</div>
	);
}
