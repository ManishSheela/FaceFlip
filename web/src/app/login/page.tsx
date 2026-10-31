"use client";

import { useRouter } from "next/navigation";
import { use, useState, type FormEvent } from "react";
import {
	COPY,
	EMAIL_PATTERN,
	LOGIN_ERROR_MESSAGES,
	MIN_PASSWORD_LENGTH,
	ROUTES,
} from "@/constants";
import { useSession } from "@/context/session-provider";
import { GOOGLE_LOGIN_URL } from "@/lib/api";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { BackLink } from "@/components/layout/back-link";
import { ScreenFrame } from "@/components/layout/screen-frame";
import type { AuthMode } from "@/types";

interface LoginPageProps {
	searchParams: Promise<{ mode?: string; error?: string }>;
}

const FIELD =
	"h-[54px] w-full rounded-full border-[1.5px] border-line bg-canvas px-[22px] text-[15px] text-ink outline-none focus:border-brand focus:bg-white";

function GoogleMark() {
	return (
		<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden>
			<path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
			<path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z" />
			<path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z" />
			<path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
		</svg>
	);
}

export default function LoginPage({ searchParams }: LoginPageProps) {
	const router = useRouter();
	const { signIn } = useSession();
	const params = use(searchParams);
	const [mode, setMode] = useState<AuthMode>(params.mode === "login" ? "login" : "signup");
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState<string | null>(
		params.error && Object.hasOwn(LOGIN_ERROR_MESSAGES, params.error)
			? LOGIN_ERROR_MESSAGES[params.error]
			: null,
	);
	const [submitting, setSubmitting] = useState(false);
	const signingUp = mode === "signup";

	const submit = async (event: FormEvent) => {
		event.preventDefault();
		if (!EMAIL_PATTERN.test(email)) return setError(COPY.auth.invalidEmail);
		if (signingUp && password.length < MIN_PASSWORD_LENGTH) {
			return setError(COPY.auth.weakPassword);
		}

		setSubmitting(true);
		const failure = await signIn(mode, email, password);
		setSubmitting(false);
		if (failure) setError(failure);
		else router.push(ROUTES.home);
	};

	return (
		<ScreenFrame>
			<BackLink onClick={() => router.push(ROUTES.home)} />
			<div className="flex flex-1 items-center justify-center py-4">
				<form
					noValidate
					onSubmit={submit}
					className="flex w-[420px] max-w-full flex-col gap-3.5 rounded-[28px] bg-white p-8 text-ink"
				>
					<div>
						<h1 className="m-0 text-[30px] font-extrabold tracking-[-0.03em]">
							{signingUp ? COPY.auth.signupTitle : COPY.auth.loginTitle}
						</h1>
						<p className="m-0 mt-1.5 text-sm text-muted">
							{signingUp ? COPY.auth.signupSub : COPY.auth.loginSub}
						</p>
					</div>

					<div role="tablist" className="flex rounded-3xl bg-canvas p-1">
						{(["signup", "login"] as const).map((tab) => (
							<button
								key={tab}
								type="button"
								role="tab"
								aria-selected={tab === mode}
								onClick={() => {
									setMode(tab);
									setError(null);
								}}
								className={cn(
									"h-[42px] flex-1 rounded-[20px] text-sm font-bold",
									tab === mode ? "bg-brand text-lime" : "bg-transparent text-ink-soft",
								)}
							>
								{tab === "signup" ? COPY.auth.signupTab : COPY.auth.loginTab}
							</button>
						))}
					</div>

					<a
						href={GOOGLE_LOGIN_URL}
						className="flex h-[54px] items-center justify-center gap-3 rounded-full border-[1.5px] border-edge bg-white text-[15px] font-bold hover:bg-canvas"
					>
						<GoogleMark />
						{signingUp ? COPY.auth.googleSignup : COPY.auth.googleLogin}
					</a>

					<div className="flex items-center gap-3 text-[13px] font-medium text-muted">
						<span className="h-px flex-1 bg-line" />
						{COPY.auth.orEmail}
						<span className="h-px flex-1 bg-line" />
					</div>

					<input
						type="email"
						autoComplete="email"
						value={email}
						onChange={(event) => setEmail(event.target.value)}
						placeholder={COPY.auth.email}
						aria-label={COPY.auth.email}
						className={FIELD}
					/>
					<input
						type="password"
						autoComplete={signingUp ? "new-password" : "current-password"}
						value={password}
						onChange={(event) => setPassword(event.target.value)}
						placeholder={COPY.auth.password}
						aria-label={COPY.auth.password}
						className={FIELD}
					/>

					{error && (
						<p role="alert" className="m-0 text-center text-sm font-medium text-danger">
							{error}
						</p>
					)}

					<Button type="submit" disabled={submitting}>
						{signingUp ? COPY.auth.createAccount : COPY.auth.login}
					</Button>
					<button
						type="button"
						onClick={() => router.push(ROUTES.home)}
						className="mt-0.5 text-center text-sm font-medium text-muted hover:text-brand"
					>
						{COPY.auth.guest}
					</button>
				</form>
			</div>
		</ScreenFrame>
	);
}
