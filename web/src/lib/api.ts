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

export type AuthResult = { user: User } | { error: string; status: number };

async function authenticate(
	mode: AuthMode,
	email: string,
	password: string,
): Promise<AuthResult | null> {
	try {
		const response = await fetch(`${API_URL}/auth/${mode === "signup" ? "signup" : "login"}`, {
			method: "POST",
			credentials: "include",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ email, password }),
		});
		const body = (await response.json()) as { user?: User; error?: string };
		if (response.ok && body.user) return { user: body.user };
		return { error: body.error ?? "", status: response.status };
	} catch (err) {
		console.error("Authentication request failed", err);
		return null;
	}
}

export const api = {
	authenticate,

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

export const GOOGLE_LOGIN_URL = `${API_URL}/auth/google`;
