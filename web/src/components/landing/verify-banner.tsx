"use client";

import { useState } from "react";
import { COPY } from "@/constants";
import { useSession } from "@/context/session-provider";
import { useToast } from "@/context/toast-provider";
import { api } from "@/lib/api";
import { Container } from "@/components/layout/container";

export function VerifyBanner() {
	const { user } = useSession();
	const showToast = useToast();
	const [sending, setSending] = useState(false);

	if (!user || user.emailVerified) return null;

	const resend = async () => {
		setSending(true);
		const result = await api.resendVerification();
		setSending(false);
		showToast(result?.ok ? COPY.auth.verifyResent : COPY.auth.failed);
	};

	return (
		<div className="bg-lime px-5 py-2.5 text-brand sm:px-12">
			<Container className="flex flex-wrap items-center justify-between gap-2 text-[13px] font-semibold">
				<span>{COPY.auth.verifyBanner}</span>
				<button
					type="button"
					disabled={sending}
					onClick={() => void resend()}
					className="font-extrabold underline underline-offset-2 disabled:opacity-60"
				>
					{COPY.auth.verifyResend}
				</button>
			</Container>
		</div>
	);
}
