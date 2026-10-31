"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { COPY, EMAIL_PATTERN, ROUTES } from "@/constants";
import { api } from "@/lib/api";
import { AUTH_FIELD } from "@/components/auth/field";
import { BackLink } from "@/components/layout/back-link";
import { ScreenFrame } from "@/components/layout/screen-frame";
import { Button } from "@/components/ui/button";

export default function ForgotPasswordPage() {
	const router = useRouter();
	const [email, setEmail] = useState("");
	const [error, setError] = useState<string | null>(null);
	const [submitting, setSubmitting] = useState(false);
	const [sent, setSent] = useState(false);

	const submit = async (event: FormEvent) => {
		event.preventDefault();
		if (!EMAIL_PATTERN.test(email)) return setError(COPY.auth.invalidEmail);

		setError(null);
		setSubmitting(true);
		const result = await api.forgotPassword(email.trim());
		setSubmitting(false);
		if (result?.ok) setSent(true);
		else setError(result?.error || COPY.auth.failed);
	};

	return (
		<ScreenFrame>
			<BackLink onClick={() => router.push(ROUTES.login)} />
			<div className="flex flex-1 items-center justify-center py-4">
				<form
					noValidate
					onSubmit={submit}
					className="flex w-[420px] max-w-full flex-col gap-3.5 rounded-[28px] bg-white p-8 text-ink"
				>
					<div>
						<h1 className="m-0 text-[30px] font-extrabold tracking-[-0.03em]">
							{COPY.auth.forgotTitle}
						</h1>
						<p className="m-0 mt-1.5 text-sm text-muted">
							{sent ? COPY.auth.linkSent : COPY.auth.forgotSubtitle}
						</p>
					</div>

					{!sent && (
						<>
							<input
								type="email"
								autoComplete="email"
								value={email}
								onChange={(event) => setEmail(event.target.value)}
								placeholder={COPY.auth.email}
								aria-label={COPY.auth.email}
								className={AUTH_FIELD}
							/>
							{error && (
								<p role="alert" className="m-0 text-center text-sm font-medium text-danger">
									{error}
								</p>
							)}
							<Button type="submit" disabled={submitting}>
								{COPY.auth.sendLink}
							</Button>
						</>
					)}

					<Link
						href={ROUTES.login}
						className="mt-0.5 text-center text-sm font-medium text-muted hover:text-brand"
					>
						{COPY.auth.backToLogin}
					</Link>
				</form>
			</div>
		</ScreenFrame>
	);
}
