import { COPY } from "@/constants";
import { cn } from "@/lib/utils";
import { FlagIcon, FriendsIcon } from "@/components/icons";

interface TopActionsProps {
	friendsEnabled: boolean;
	shiftedForChat: boolean;
	onFriends: () => void;
	onReport: () => void;
}

const ACTION =
	"flex h-9 items-center gap-1.5 rounded-[18px] bg-black/35 text-[13px] font-semibold text-white transition-colors";

export function TopActions({
	friendsEnabled,
	shiftedForChat,
	onFriends,
	onReport,
}: TopActionsProps) {
	return (
		<div
			className={cn(
				"absolute right-5 top-5 z-[4] flex gap-2",
				shiftedForChat && "lg:right-[380px]",
			)}
		>
			<button
				type="button"
				disabled={!friendsEnabled}
				onClick={onFriends}
				aria-label={COPY.chat.friends}
				className={cn(ACTION, "px-2.5 sm:px-3.5", friendsEnabled && "hover:bg-brand")}
			>
				<FriendsIcon size={16} />
				<span className="hidden sm:inline">{COPY.chat.friends}</span>
			</button>
			<button type="button" onClick={onReport} className={cn(ACTION, "px-3.5 hover:bg-danger")}>
				<FlagIcon size={15} />
				{COPY.chat.report}
			</button>
		</div>
	);
}
