import type { ReactNode } from "react";
import { COPY } from "@/constants";
import { cn } from "@/lib/utils";
import {
	AddFriendIcon,
	CameraIcon,
	ChatIcon,
	CloseIcon,
	FilterIcon,
	MicIcon,
} from "@/components/icons";

type ToolTone = "idle" | "active" | "warn";

const TONES: Record<ToolTone, string> = {
	idle: "bg-chip text-ink",
	active: "bg-brand text-white",
	warn: "bg-danger text-white",
};

function ToolButton({
	label,
	tone,
	disabled = false,
	onClick,
	children,
}: {
	label: string;
	tone: ToolTone;
	disabled?: boolean;
	onClick: () => void;
	children: ReactNode;
}) {
	return (
		<button
			type="button"
			aria-label={label}
			title={label}
			aria-pressed={tone !== "idle"}
			disabled={disabled}
			onClick={onClick}
			className={cn(
				"flex h-11 w-11 items-center justify-center rounded-full transition-colors",
				TONES[tone],
				disabled && "opacity-60",
			)}
		>
			{children}
		</button>
	);
}

interface ControlDockProps {
	micOn: boolean;
	camOn: boolean;
	chatOpen: boolean;
	isFriend: boolean;
	sidePanelOpen: boolean;
	friendsEnabled: boolean;
	onToggleMic: () => void;
	onToggleCam: () => void;
	onToggleChat: () => void;
	onAddFriend: () => void;
	onFilters: () => void;
	onStop: () => void;
	onNext: () => void;
}

export function ControlDock(props: ControlDockProps) {
	return (
		<div
			className={cn(
				"absolute bottom-6 left-0 right-0 flex justify-center",
				props.sidePanelOpen && "max-lg:hidden lg:right-[360px]",
			)}
		>
			<div className="flex flex-col items-center gap-2 rounded-[34px] bg-white/90 p-2 shadow-[0_10px_30px_rgba(0,0,0,.2)] lg:flex-row">
				<div className="flex gap-1.5">
					<ToolButton label="Microphone" tone={props.micOn ? "idle" : "warn"} onClick={props.onToggleMic}>
						<MicIcon />
					</ToolButton>
					<ToolButton label="Camera" tone={props.camOn ? "idle" : "warn"} onClick={props.onToggleCam}>
						<CameraIcon />
					</ToolButton>
					<ToolButton label="Text chat" tone={props.chatOpen ? "active" : "idle"} onClick={props.onToggleChat}>
						<ChatIcon />
					</ToolButton>
					<ToolButton
						label="Add friend"
						tone={props.isFriend ? "active" : "idle"}
						disabled={!props.friendsEnabled}
						onClick={props.onAddFriend}
					>
						<AddFriendIcon />
					</ToolButton>
					<ToolButton label="Filters" tone="idle" onClick={props.onFilters}>
						<FilterIcon />
					</ToolButton>
				</div>
				<div className="flex gap-1.5 self-stretch">
					<button
						type="button"
						aria-label="Stop"
						title="Stop"
						onClick={props.onStop}
						className="flex h-11 w-11 items-center justify-center rounded-full bg-chip text-ink transition-colors hover:bg-danger hover:text-white"
					>
						<CloseIcon size={18} />
					</button>
					<button
						type="button"
						onClick={props.onNext}
						className="h-11 min-w-[110px] flex-1 rounded-full bg-brand px-5 text-base font-extrabold text-lime transition-colors hover:bg-brand-hover"
					>
						{COPY.chat.next}
					</button>
				</div>
			</div>
		</div>
	);
}
