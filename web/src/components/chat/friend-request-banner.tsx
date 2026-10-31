import { COPY } from "@/constants";

interface FriendRequestBannerProps {
	name: string;
	onRespond: (accept: boolean) => void;
}

export function FriendRequestBanner({ name, onRespond }: FriendRequestBannerProps) {
	return (
		<div className="absolute bottom-[150px] left-1/2 z-[2] flex w-[min(92%,420px)] -translate-x-1/2 items-center gap-2 rounded-3xl bg-white/90 py-2 pl-4 pr-2 text-ink shadow-[0_10px_30px_rgba(0,0,0,.2)] lg:bottom-24">
			<p className="m-0 min-w-0 flex-1 truncate text-[13px] font-semibold">
				{COPY.chat.friendRequest(name)}
			</p>
			<button
				type="button"
				onClick={() => onRespond(false)}
				className="px-2 text-[13px] font-medium text-muted"
			>
				{COPY.chat.decline}
			</button>
			<button
				type="button"
				onClick={() => onRespond(true)}
				className="h-9 rounded-full bg-brand px-4 text-[13px] font-bold text-lime"
			>
				{COPY.chat.accept}
			</button>
		</div>
	);
}
