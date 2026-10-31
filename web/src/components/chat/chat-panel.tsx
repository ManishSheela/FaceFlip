"use client";

import { useEffect, useRef, useState } from "react";
import { COPY, MAX_CHAT_LENGTH, QUICK_REPLIES } from "@/constants";
import { cn } from "@/lib/utils";
import { SendIcon } from "@/components/icons";
import type { ChatMessage } from "@/types";

interface ChatPanelProps {
	messages: ChatMessage[];
	onSend: (text: string) => void;
	onClose: () => void;
}

export function ChatPanel({ messages, onSend, onClose }: ChatPanelProps) {
	const [draft, setDraft] = useState("");
	const endRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		endRef.current?.scrollIntoView({ block: "end" });
	}, [messages]);

	return (
		<aside
			aria-label={COPY.chat.chatTitle}
			className="absolute inset-x-0 bottom-0 z-[3] flex h-[46%] flex-col rounded-t-3xl bg-white text-ink shadow-[0_10px_30px_rgba(0,0,0,.2)] lg:inset-y-0 lg:left-auto lg:right-0 lg:h-auto lg:w-[360px] lg:rounded-none"
		>
			<div className="flex flex-none items-center gap-3 border-b border-line px-[18px] py-4">
				<h2 className="m-0 flex-1 text-lg font-extrabold tracking-[-0.02em]">
					{COPY.chat.chatTitle}
				</h2>
				<button
					type="button"
					aria-label={COPY.chat.close}
					onClick={onClose}
					className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-canvas text-lg hover:bg-hover"
				>
					×
				</button>
			</div>

			<div className="flex min-h-0 flex-1 flex-col gap-2 overflow-auto bg-paper px-[18px] py-4 text-sm">
				<p className="m-0 mb-1 self-center rounded-xl bg-chip px-3 py-[5px] text-xs text-muted">
					{COPY.chat.chatHint}
				</p>
				{messages.map((message) => (
					<p
						key={message.id}
						className={cn(
							"m-0 max-w-[82%] break-words px-3.5 py-2.5 leading-[1.4]",
							message.fromSelf
								? "self-end rounded-[18px_18px_4px_18px] bg-brand text-cream"
								: "self-start rounded-[18px_18px_18px_4px] bg-white text-ink",
						)}
					>
						{message.text}
					</p>
				))}
				<div ref={endRef} />
			</div>

			{messages.length === 0 && (
				<div className="flex flex-none gap-2 overflow-x-auto bg-white px-[18px] pt-2.5">
					{QUICK_REPLIES.map((reply) => (
						<button
							key={reply}
							type="button"
							onClick={() => onSend(reply)}
							className="flex-none whitespace-nowrap rounded-2xl border-[1.5px] border-edge px-3.5 py-[7px] text-[13px] font-semibold hover:bg-canvas"
						>
							{reply}
						</button>
					))}
				</div>
			)}

			<form
				className="flex flex-none gap-2 bg-white px-[18px] pb-4 pt-3"
				onSubmit={(event) => {
					event.preventDefault();
					onSend(draft);
					setDraft("");
				}}
			>
				<input
					value={draft}
					maxLength={MAX_CHAT_LENGTH}
					onChange={(event) => setDraft(event.target.value)}
					placeholder={COPY.chat.messagePlaceholder}
					aria-label={COPY.chat.messagePlaceholder}
					className="h-[46px] min-w-0 flex-1 rounded-full border-[1.5px] border-line bg-canvas px-[18px] text-sm outline-none focus:border-brand focus:bg-white"
				/>
				<button
					type="submit"
					aria-label={COPY.chat.send}
					className="flex h-[46px] w-[46px] flex-none items-center justify-center rounded-full bg-brand text-lime hover:bg-brand-hover"
				>
					<SendIcon />
				</button>
			</form>
		</aside>
	);
}
