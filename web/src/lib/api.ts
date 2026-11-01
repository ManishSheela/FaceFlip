import { API_URL } from "@/constants";
import type { AuthMode, FriendsList, Preferences, User } from "@/types";

async function request<T>(path: string, init?: RequestInit): Promise<T | null> {
	try {
		const response = await fetch(`${API_URL}${path}`, {
			credentials: "include",
			headers: { "Content-Type": "application/json" },
			...init,
		});
		if (!response.ok) {
			console.error(`${init?.method ?? "GET"} ${path} failed: ${response.status}`);
			return null;
		}
		return (await response.json()) as T;
	} catch (err) {
		console.error(`${init?.method ?? "GET"} ${path} failed`, err);
		return null;
	}
}

export type AuthResult =
	| { user: User; referralPending: boolean }
	| { error: string; status: number };

async function authenticate(
	mode: AuthMode,
	email: string,
	password: string,
	ref?: string | null,
): Promise<AuthResult | null> {
	try {
		const response = await fetch(`${API_URL}/auth/${mode === "signup" ? "signup" : "login"}`, {
			method: "POST",
			credentials: "include",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ email, password, ref: mode === "signup" ? ref : undefined }),
		});
		const body = (await response.json()) as {
			user?: User;
			error?: string;
			referralPending?: boolean;
		};
		if (response.ok && body.user) {
			return { user: body.user, referralPending: body.referralPending ?? false };
		}
		return { error: body.error ?? "", status: response.status };
	} catch (err) {
		console.error("Authentication request failed", err);
		return null;
	}
}

async function postAuth<T>(path: string, payload: unknown): Promise<{ ok: true; data: T } | { ok: false; error: string } | null> {
	try {
		const response = await fetch(`${API_URL}${path}`, {
			method: "POST",
			credentials: "include",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(payload),
		});
		const body = (await response.json()) as T & { error?: string };
		if (response.ok) return { ok: true, data: body };
		return { ok: false, error: body.error ?? "" };
	} catch (err) {
		console.error(`POST ${path} failed`, err);
		return null;
	}
}

export const api = {
	authenticate,

	forgotPassword(email: string) {
		return postAuth<{ ok: boolean }>("/auth/forgot", { email });
	},

	verifyEmail(token: string) {
		return postAuth<{ ok: boolean; referralBonusHours: number }>("/auth/verify", { token });
	},

	resendVerification() {
		return postAuth<{ ok: boolean }>("/auth/verify/resend", {});
	},

	resetPassword(token: string, password: string) {
		return postAuth<{ user: User }>("/auth/reset", { token, password });
	},

	async fetchStats() {
		return request<{ online: number; waiting: number }>("/stats");
	},

	// Live hour waitlist (disabled):
	// async joinWaitlist(email: string) {
	// 	const data = await request<{ ok: boolean }>("/waitlist", {
	// 		method: "POST",
	// 		body: JSON.stringify({ email }),
	// 	});
	// 	return data?.ok === true;
	// },

	async fetchSession() {
		const data = await request<{ user: User | null }>("/auth/me");
		return data?.user ?? null;
	},

	async updateProfile(patch: Partial<Preferences>) {
		const data = await request<{ user: User }>("/auth/me", {
			method: "PATCH",
			body: JSON.stringify(patch),
		});
		return data?.user ?? null;
	},

	logout() {
		return request("/auth/logout", { method: "POST" });
	},

	fetchFriends() {
		return request<FriendsList>("/friends");
	},

	async respondToFriendRequest(friendshipId: string, accept: boolean) {
		const data = await request<{ ok: boolean }>(
			`/friends/${encodeURIComponent(friendshipId)}/respond`,
			{ method: "POST", body: JSON.stringify({ accept }) },
		);
		return data?.ok === true;
	},

	async removeFriend(friendshipId: string) {
		const data = await request<{ ok: boolean }>(
			`/friends/${encodeURIComponent(friendshipId)}`,
			{ method: "DELETE" },
		);
		return data?.ok === true;
	},
};

// Passes a stored invite code through the Google redirect so the reward still applies.
export function googleLoginUrl(ref: string | null): string {
	return ref ? `${API_URL}/auth/google?ref=${encodeURIComponent(ref)}` : `${API_URL}/auth/google`;
}
