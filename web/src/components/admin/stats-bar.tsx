import type { AdminStats } from "@/lib/admin-api";

export function StatsBar({ stats }: { stats: AdminStats | null }) {
	const items = [
		{ label: "Online now", value: stats?.online },
		{ label: "Waiting", value: stats?.waiting },
		{ label: "Users", value: stats?.users, note: stats ? `+${stats.newUsers} today` : undefined },
		{ label: "Open reports", value: stats?.openReports, alert: (stats?.openReports ?? 0) > 0 },
		{ label: "Active bans", value: stats?.activeBans },
	];

	return (
		<div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
			{items.map((item) => (
				<div key={item.label} className="rounded-2xl bg-white p-4 text-ink">
					<p className="m-0 text-xs font-semibold text-muted">{item.label}</p>
					<p
						className={`m-0 mt-1 text-[28px] font-extrabold leading-none tracking-[-0.03em] ${
							item.alert ? "text-danger" : ""
						}`}
					>
						{item.value ?? "–"}
					</p>
					{item.note && <p className="m-0 mt-1 text-xs text-muted">{item.note}</p>}
				</div>
			))}
		</div>
	);
}
