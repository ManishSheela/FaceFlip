"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useState, type FormEvent } from "react";
import { COPY, MIN_PASSWORD_LENGTH, ROUTES } from "@/constants";
import { useSession } from "@/context/session-provider";
import { useToast } from "@/context/toast-provider";
import { AUTH_FIELD } from "@/components/auth/field";
import { ScreenFrame } from "@/components/layout/screen-frame";
import { Button } from "@/components/ui/button";

interface ResetPasswordPageProps {
	searchParams: Promise<{ token?: string }>;
}

export default function ResetPasswordPage({ searchParams }: ResetPasswordPageProps) {
	const router = useRouter();
	const showToast = useToast();
	const { resetPassword } = useSession();
	const { token } = use(searchParams);
	const [password, setPassword] = useState("");
	const [error, setError] = useState<string | null>(token ? null : COPY.auth.resetMissing);
	const [submitting, setSubmitting] = useState(false);
	const linkProblem = error === COPY.auth.resetMissing;

	const submit = async (event: FormEvent) => {
		event.preventDefault();
		if (!token) return;
		if (password.length < MIN_PASSWORD_LENGTH) return setError(COPY.auth.weakPassword);

		setError(null);
		setSubmitting(true);
		const failure = await resetPassword(token, password);
		setSubmitting(false);
		if (failure) return setError(failure);

		showToast(COPY.auth.resetDone);
		router.push(ROUTES.home);
	};

	return (
		<ScreenFrame>
			<div className="flex flex-1 items-center justify-center py-4">
				<form
					noValidate
					onSubmit={submit}
					className="flex w-[420px] max-w-full flex-col gap-3.5 rounded-[28px] bg-white p-8 text-ink"
				>
					<h1 className="m-0 text-[30px] font-extrabold tracking-[-0.03em]">
						{COPY.auth.resetTitle}
					</h1>

					{!linkProblem && (
						<>
							<input
								type="password"
								autoComplete="new-password"
								value={password}
								onChange={(event) => setPassword(event.target.value)}
								placeholder={COPY.auth.newPassword}
								aria-label={COPY.auth.newPassword}
								className={AUTH_FIELD}
							/>
							<Button type="submit" disabled={submitting}>
								{COPY.auth.resetPassword}
							</Button>
						</>
					)}

					{error && (
						<p role="alert" className="m-0 text-center text-sm font-medium text-danger">
							{error}
						</p>
					)}

					<Link
						href={linkProblem ? ROUTES.forgotPassword : ROUTES.login}
						className="mt-0.5 text-center text-sm font-medium text-muted hover:text-brand"
					>
						{linkProblem ? COPY.auth.requestNewLink : COPY.auth.backToLogin}
					</Link>
				</form>
			</div>
		</ScreenFrame>
	);
}
