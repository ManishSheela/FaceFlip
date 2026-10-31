"use client";

import { COPY } from "@/constants";
import { useOnlineCount } from "@/hooks/use-online-count";

export function OnlineBadge() {
	const online = useOnlineCount();
	if (online === null) return null;

	return (
		<p className="m-0 flex items-center gap-2 text-[13px] font-semibold text-muted">
			<span className={`h-2 w-2 rounded-full ${online > 0 ? "bg-live" : "bg-faint"}`} />
			{online > 0 ? COPY.landing.liveNow(online) : COPY.landing.liveEmpty}
		</p>
	);
}
