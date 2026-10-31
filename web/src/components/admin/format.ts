import type { ReportReasonCode } from "@/lib/admin-api";

export const REASON_LABELS: Record<ReportReasonCode, string> = {
	INAPPROPRIATE: "Inappropriate content",
	HARASSMENT: "Harassment",
	UNDERAGE: "Under 18",
};

export const BAN_OPTIONS = [
	{ label: "24 hours", hours: 24 },
	{ label: "7 days", hours: 24 * 7 },
	{ label: "30 days", hours: 24 * 30 },
	{ label: "Permanent", hours: 24 * 365 * 10 },
] as const;

export function timeAgo(iso: string): string {
	const minutes = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60_000));
	if (minutes < 1) return "just now";
	if (minutes < 60) return `${minutes} min ago`;
	const hours = Math.round(minutes / 60);
	if (hours < 48) return `${hours} h ago`;
	return `${Math.round(hours / 24)} days ago`;
}

export function untilLabel(iso: string): string {
	const hours = Math.round((new Date(iso).getTime() - Date.now()) / 3_600_000);
	if (hours > 24 * 365) return "permanent";
	if (hours < 48) return `${Math.max(hours, 0)} h left`;
	return `${Math.round(hours / 24)} days left`;
}

export function subjectTitle(subject: { kind: string; name: string | null; email: string | null; key: string }): string {
	if (subject.kind === "account") return subject.name ?? subject.key;
	return `Guest ${subject.key.slice(3, 11)}`;
}
