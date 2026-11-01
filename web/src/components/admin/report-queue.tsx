"use client";

import { useState } from "react";
import { adminApi, type ReportSubject } from "@/lib/admin-api";
import { BAN_OPTIONS, REASON_LABELS, subjectTitle, timeAgo, untilLabel } from "./format";

interface ReportQueueProps {
	subjects: ReportSubject[] | null;
	onChanged: () => void;
	onError: (message: string) => void;
}

const BUTTON =
	"rounded-full border-[1.5px] border-edge px-3.5 py-1.5 text-[13px] font-bold text-ink hover:bg-canvas disabled:opacity-50";

function SubjectCard({
	subject,
	onChanged,
	onError,
}: {
	subject: ReportSubject;
	onChanged: () => void;
	onError: (message: string) => void;
}) {
	const [busy, setBusy] = useState(false);
	const underage = (subject.reasons.UNDERAGE ?? 0) > 0;

	const run = async (action: () => Promise<boolean>) => {
		setBusy(true);
		const ok = await action();
		setBusy(false);
		if (ok) onChanged();
		else onError("That action failed. Try again.");
	};

	const ban = (label: string, hours: number) => {
		const target = subjectTitle(subject);
		if (hours > 24 * 30 && !window.confirm(`Ban ${target} permanently?`)) return;
		void run(() => adminApi.ban(subject.key, hours, `Admin ban (${label}): ${Object.keys(subject.reasons).join(", ")}`));
	};

	return (
		<li className={`rounded-2xl bg-white p-5 text-ink ${underage ? "ring-2 ring-danger" : ""}`}>
			<div className="flex flex-wrap items-start justify-between gap-3">
				<div className="min-w-0">
					<h3 className="m-0 truncate text-[17px] font-extrabold tracking-[-0.02em]">
						{subjectTitle(subject)}
						<span className="ml-2 rounded-lg bg-canvas px-2 py-0.5 align-middle text-[11px] font-bold uppercase text-muted">
							{subject.kind}
						</span>
					</h3>
					{subject.email && <p className="m-0 mt-0.5 truncate text-[13px] text-muted">{subject.email}</p>}
					<p className="m-0 mt-0.5 break-all text-xs text-muted">{subject.key}</p>
				</div>
				<div className="text-right text-[13px]">
					<p className="m-0 font-bold">
						{subject.reporters} {subject.reporters === 1 ? "reporter" : "reporters"} · {subject.total} {subject.total === 1 ? "report" : "reports"}
					</p>
					<p className="m-0 text-muted">Latest {timeAgo(subject.latestAt)}</p>
				</div>
			</div>

			<div className="mt-3 flex flex-wrap gap-2">
				{(Object.entries(subject.reasons) as [keyof typeof REASON_LABELS, number][]).map(([reason, count]) => (
					<span
						key={reason}
						className={`rounded-full px-3 py-1 text-xs font-bold ${
							reason === "UNDERAGE" ? "bg-danger text-white" : "bg-canvas text-ink"
						}`}
					>
						{REASON_LABELS[reason]} × {count}
					</span>
				))}
				{subject.banUntil && (
					<span className="rounded-full bg-brand px-3 py-1 text-xs font-bold text-lime">
						Banned · {untilLabel(subject.banUntil)}
					</span>
				)}
			</div>

			<ul className="m-0 mt-3 list-none space-y-2 p-0 text-[13px] text-muted">
				{subject.recent.map((report) => (
					<li key={report.id}>
						{REASON_LABELS[report.reason]} · {timeAgo(report.createdAt)}
						{report.fromGuest && " · from a guest"}
						{report.evidence.length > 0 && (
							<details className="mt-1">
								<summary className="cursor-pointer font-semibold text-ink">
									Chat ({report.evidence.length} messages)
								</summary>
								<ul className="m-0 mt-1.5 list-none space-y-1 rounded-xl bg-canvas p-3 text-ink">
									{report.evidence.map((line, index) => (
										<li key={index}>
											<span
												className={`mr-1.5 font-bold ${
													line.from === "reported" ? "text-danger" : "text-muted"
												}`}
											>
												{line.from === "reported" ? "Reported" : "Reporter"}:
											</span>
											{line.text}
										</li>
									))}
								</ul>
							</details>
						)}
					</li>
				))}
			</ul>

			<div className="mt-4 flex flex-wrap items-center gap-2">
				<span className="text-[13px] font-semibold text-muted">Ban for</span>
				{BAN_OPTIONS.map((option) => (
					<button
						key={option.label}
						type="button"
						disabled={busy}
						className={BUTTON}
						onClick={() => ban(option.label, option.hours)}
					>
						{option.label}
					</button>
				))}
				<button
					type="button"
					disabled={busy}
					className={`${BUTTON} ml-auto text-muted`}
					onClick={() => void run(() => adminApi.dismiss(subject.key))}
				>
					Dismiss
				</button>
			</div>
		</li>
	);
}

export function ReportQueue({ subjects, onChanged, onError }: ReportQueueProps) {
	if (!subjects) return <p className="m-0 text-mint">Loading reports…</p>;
	if (subjects.length === 0) {
		return <p className="m-0 rounded-2xl bg-white p-6 text-center text-muted">No open reports. Nice.</p>;
	}

	return (
		<ul className="m-0 flex list-none flex-col gap-3 p-0">
			{subjects.map((subject) => (
				<SubjectCard key={subject.key} subject={subject} onChanged={onChanged} onError={onError} />
			))}
		</ul>
	);
}
