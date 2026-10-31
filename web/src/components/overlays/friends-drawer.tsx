"use client";

import { COPY } from "@/constants";
import { useFriends } from "@/hooks/use-friends";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Drawer } from "@/components/ui/drawer";

export function FriendsDrawer({ onClose }: { onClose: () => void }) {
	const { friends, requests, status, reload, respond, remove } = useFriends();

	return (
		<Drawer label={COPY.friends.title} onClose={onClose}>
			<div className="flex items-center justify-between">
				<h2 className="m-0 text-[26px] font-extrabold tracking-[-0.03em]">
					{COPY.friends.title}
				</h2>
				<button
					type="button"
					onClick={onClose}
					className="text-sm font-medium text-muted"
				>
					{COPY.chat.close}
				</button>
			</div>

			{status === "loading" && (
				<p className="m-0 text-sm text-muted">{COPY.friends.loading}</p>
			)}

			{status === "error" && (
				<>
					<p className="m-0 text-sm text-muted">{COPY.friends.loadFailed}</p>
					<Button variant="soft" size="md" onClick={() => void reload()}>
						{COPY.friends.retry}
					</Button>
				</>
			)}

			{status === "ready" && requests.length > 0 && (
				<section className="flex flex-col gap-2">
					<h3 className="m-0 text-[13px] font-medium text-muted">
						{COPY.friends.requests}
					</h3>
					{requests.map((request) => (
						<div
							key={request.friendshipId}
							className="flex items-center gap-3 rounded-[18px] bg-canvas p-3"
						>
							<Avatar name={request.name} size={44} colorClass="bg-brand text-lime" />
							<p className="m-0 min-w-0 flex-1 truncate text-[15px] font-bold">
								{request.name}
							</p>
							<button
								type="button"
								onClick={() => void respond(request.friendshipId, false)}
								className="text-[13px] font-medium text-muted"
							>
								{COPY.chat.decline}
							</button>
							<button
								type="button"
								onClick={() => void respond(request.friendshipId, true)}
								className="h-9 rounded-full bg-brand px-4 text-[13px] font-bold text-lime"
							>
								{COPY.chat.accept}
							</button>
						</div>
					))}
				</section>
			)}

			{status === "ready" && friends.length === 0 && (
				<p className="m-0 mt-2 text-sm leading-normal text-muted">
					{COPY.friends.empty}
				</p>
			)}

			{status === "ready" && (
				<ul className="m-0 flex list-none flex-col gap-3.5 p-0">
					{friends.map((friend) => (
						<li
							key={friend.friendshipId}
							className="flex items-center gap-3 rounded-[18px] bg-canvas p-3"
						>
							<Avatar name={friend.name} size={44} colorClass="bg-brand text-lime" />
							<div className="min-w-0 flex-1">
								<p className="m-0 truncate text-[15px] font-bold">{friend.name}</p>
								<p className="m-0 mt-0.5 flex items-center gap-1.5 text-xs text-muted">
									<span
										className={cn(
											"h-[7px] w-[7px] rounded-full",
											friend.online ? "bg-online" : "bg-disabled",
										)}
									/>
									{friend.online ? COPY.friends.online : COPY.friends.offline}
								</p>
							</div>
							<button
								type="button"
								aria-label={`Remove ${friend.name}`}
								onClick={() => void remove(friend.friendshipId)}
								className="px-1 text-lg text-faint hover:text-danger"
							>
								×
							</button>
						</li>
					))}
				</ul>
			)}
		</Drawer>
	);
}
