import { COPY, GENDER_BADGE_CLASSES, GENDER_SYMBOLS } from "@/constants";
import { cn } from "@/lib/utils";
import type { CallPhase, MatchPartner } from "@/types";

interface StatusChipProps {
	phase: CallPhase;
	partner: MatchPartner | null;
}

function statusText(phase: CallPhase, partner: MatchPartner | null) {
	switch (phase) {
		case "connected":
			return partner ? COPY.chat.chipConnected(partner.gender) : COPY.chat.chipConnecting;
		case "connecting":
			return COPY.chat.chipConnecting;
		case "searching":
			return COPY.chat.chipSearching;
		case "media":
		case "blocked":
		case "banned":
			return COPY.chat.chipWaiting;
		case "left":
		case "offline":
			return COPY.chat.chipDisconnected;
	}
}

export function StatusChip({ phase, partner }: StatusChipProps) {
	const connected = phase === "connected";

	return (
		<div className="absolute left-5 top-5 flex max-w-[48%] items-center gap-2 rounded-[18px] bg-black/35 px-3.5 py-2 text-[13px] font-semibold text-white sm:max-w-[70%]">
			<span
				className={cn("h-2 w-2 flex-none rounded-full", connected ? "bg-live" : "bg-faint")}
			/>
			{connected && partner && (
				<span
					className={cn(
						"flex h-[22px] w-[22px] flex-none items-center justify-center rounded-full text-[15px] font-bold leading-none text-white",
						GENDER_BADGE_CLASSES[partner.gender],
					)}
				>
					{GENDER_SYMBOLS[partner.gender]}
				</span>
			)}
			{statusText(phase, partner)}
		</div>
	);
}
