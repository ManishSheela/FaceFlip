import { API_URL } from "@/constants";

export interface AdminStats {
	online: number;
	waiting: number;
	users: number;
	newUsers: number;
	openReports: number;
	activeBans: number;
}

export type ReportReasonCode = "INAPPROPRIATE" | "HARASSMENT" | "UNDERAGE";

export interface ReportSubject {
	key: string;
	kind: "account" | "guest";
	name: string | null;
	email: string | null;
	accountCreatedAt: string | null;
	total: number;
	reporters: number;
	reasons: Partial<Record<ReportReasonCode, number>>;
	latestAt: string;
	banUntil: string | null;
	recent: {
		id: string;
		reason: ReportReasonCode;
		createdAt: string;
		fromGuest: boolean;
		evidence: { from: "reporter" | "reported"; text: string; at: string }[];
	}[];
}

export interface AdminBan {
	key: string;
	until: string;
	reason: string;
	createdAt: string;
	name: string | null;
	email: string | null;
}

export interface AdminOverview {
	stats: AdminStats;
	subjects: ReportSubject[];
	bans: AdminBan[];
}

async function call<T>(path: string, method = "GET", body?: unknown): Promise<T | null> {
	try {
		const response = await fetch(`${API_URL}/admin${path}`, {
			method,
			credentials: "include",
			headers: { "Content-Type": "application/json" },
			body: body === undefined ? undefined : JSON.stringify(body),
		});
		if (!response.ok) return null;
		return (await response.json()) as T;
	} catch (err) {
		console.error(`${method} /admin${path} failed`, err);
		return null;
	}
}

export const adminApi = {
	overview: () => call<AdminOverview>("/overview"),
	dismiss: async (key: string) => (await call<{ ok: boolean }>("/reports/dismiss", "POST", { key }))?.ok === true,
	ban: async (key: string, hours: number, reason: string) =>
		(await call<{ ok: boolean }>("/bans", "POST", { key, hours, reason }))?.ok === true,
	unban: async (key: string) => (await call<{ ok: boolean }>("/bans", "DELETE", { key }))?.ok === true,
};
