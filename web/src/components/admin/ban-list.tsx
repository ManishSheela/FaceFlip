"use client";

import { useState } from "react";
import { adminApi, type AdminBan } from "@/lib/admin-api";
import { untilLabel } from "./format";

interface BanListProps {
	bans: AdminBan[] | null;
	onChanged: () => void;
	onError: (message: string) => void;
}

export function BanList({ bans, onChanged, onError }: BanListProps) {
	const [busyKey, setBusyKey] = useState<string | null>(null);

	const unban = async (key: string) => {
		setBusyKey(key);
		const ok = await adminApi.unban(key);
		setBusyKey(null);
		if (ok) onChanged();
		else onError("Couldn't remove that ban. Try again.");
	};

	if (!bans) return <p className="m-0 text-mint">Loading bans…</p>;
	if (bans.length === 0) {
		return <p className="m-0 rounded-2xl bg-white p-6 text-center text-muted">No active bans.</p>;
	}

	return (
		<ul className="m-0 flex list-none flex-col gap-3 p-0">
			{bans.map((ban) => (
				<li
					key={ban.key}
					className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 text-ink"
				>
					<div className="min-w-0">
						<p className="m-0 truncate font-bold">{ban.name ?? (ban.key.startsWith("ip:") ? `Guest ${ban.key.slice(3, 11)}` : ban.key)}</p>
						{ban.email && <p className="m-0 truncate text-[13px] text-muted">{ban.email}</p>}
						<p className="m-0 break-all text-xs text-muted">{ban.key}</p>
						<p className="m-0 mt-1 text-[13px] text-muted">
							{ban.reason} · {untilLabel(ban.until)}
						</p>
					</div>
					<button
						type="button"
						disabled={busyKey === ban.key}
						onClick={() => void unban(ban.key)}
						className="rounded-full border-[1.5px] border-edge px-3.5 py-1.5 text-[13px] font-bold hover:bg-canvas disabled:opacity-50"
					>
						Unban
					</button>
				</li>
			))}
		</ul>
	);
}
