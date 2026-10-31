"use client";

import { useEffect, useState } from "react";
import { STATS_POLL_MS } from "@/constants";
import { api } from "@/lib/api";

export function useOnlineCount(): number | null {
	const [online, setOnline] = useState<number | null>(null);

	useEffect(() => {
		let cancelled = false;
		const poll = () =>
			api.fetchStats().then((stats) => {
				if (!cancelled && stats) setOnline(stats.online);
			});
		void poll();
		const timer = window.setInterval(poll, STATS_POLL_MS);
		return () => {
			cancelled = true;
			window.clearInterval(timer);
		};
	}, []);

	return online;
}
