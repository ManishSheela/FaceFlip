// Live hour section (disabled). Replaced by the referral section.
// Uncomment this file, LIVE_HOUR in constants, lib/live-hour.ts and the copy to bring it back.
export {};

// "use client";
//
// import { useState, type FormEvent } from "react";
// import { COPY, EMAIL_PATTERN, LIVE_HOUR } from "@/constants";
// import { api } from "@/lib/api";
// import { shareInvite } from "@/lib/invite";
// import { isLiveHourNow } from "@/lib/live-hour";
// import { useToast } from "@/context/toast-provider";
// import { Button } from "@/components/ui/button";
// import { Container } from "@/components/layout/container";
//
// export function LiveSection() {
// 	const showToast = useToast();
// 	const [email, setEmail] = useState("");
// 	const [status, setStatus] = useState<"idle" | "sending" | "done" | "failed">("idle");
// 	const liveNow = isLiveHourNow();
//
// 	const submit = async (event: FormEvent) => {
// 		event.preventDefault();
// 		if (!EMAIL_PATTERN.test(email)) return setStatus("failed");
// 		setStatus("sending");
// 		setStatus((await api.joinWaitlist(email)) ? "done" : "failed");
// 	};
//
// 	const invite = async () => {
// 		if ((await shareInvite()) === "copied") showToast(COPY.chat.inviteCopied);
// 	};
//
// 	return (
// 		<section className="bg-brand px-5 pb-4 sm:px-12">
// 			<Container>
// 				<div className="flex flex-col gap-5 rounded-[28px] bg-white/10 p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
// 					<div className="max-w-[480px]">
// 						<p className="m-0 text-[22px] font-extrabold tracking-[-0.03em] text-cream">
// 							{liveNow
// 								? COPY.landing.liveHourOn(LIVE_HOUR.label)
// 								: COPY.landing.liveHourNext(LIVE_HOUR.label)}
// 						</p>
// 						<p className="m-0 mt-1.5 text-[15px] leading-normal text-mint">
// 							{COPY.landing.liveHourBlurb}
// 						</p>
// 					</div>
//
// 					<div className="flex w-full flex-col gap-3 lg:w-[380px]">
// 						{status === "done" ? (
// 							<p className="m-0 text-sm font-semibold text-lime">{COPY.landing.waitlistDone}</p>
// 						) : (
// 							<form noValidate onSubmit={submit} className="flex flex-col gap-2">
// 								<label className="text-[13px] font-semibold text-cream" htmlFor="waitlist-email">
// 									{COPY.landing.waitlistTitle}
// 								</label>
// 								<div className="flex gap-2">
// 									<input
// 										id="waitlist-email"
// 										type="email"
// 										autoComplete="email"
// 										value={email}
// 										onChange={(event) => {
// 											setEmail(event.target.value);
// 											setStatus("idle");
// 										}}
// 										placeholder={COPY.landing.waitlistPlaceholder}
// 										className="h-12 min-w-0 flex-1 rounded-full border-[1.5px] border-transparent bg-white px-5 text-[15px] text-ink outline-none focus:border-lime"
// 									/>
// 									<Button type="submit" variant="lime" size="md" disabled={status === "sending"}>
// 										{COPY.landing.waitlistJoin}
// 									</Button>
// 								</div>
// 								{status === "failed" && (
// 									<p role="alert" className="m-0 text-[13px] text-lime">
// 										{COPY.landing.waitlistFailed}
// 									</p>
// 								)}
// 							</form>
// 						)}
// 						<button
// 							type="button"
// 							onClick={() => void invite()}
// 							className="self-start text-sm font-semibold text-cream underline-offset-4 hover:text-lime hover:underline"
// 						>
// 							{COPY.chat.invite}
// 						</button>
// 					</div>
// 				</div>
// 			</Container>
// 		</section>
// 	);
// }
