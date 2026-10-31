"use client";

import { useState } from "react";
import { COPY, REPORT_REASONS } from "@/constants";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { Toggle } from "@/components/ui/toggle";
import type { ReportReason } from "@/types";

interface ReportSheetProps {
	onSubmit: (reason: ReportReason, block: boolean) => void;
	onClose: () => void;
}

export function ReportSheet({ onSubmit, onClose }: ReportSheetProps) {
	const [reason, setReason] = useState<ReportReason>(REPORT_REASONS[0]);
	const [block, setBlock] = useState(true);

	return (
		<Sheet label={COPY.report.title} onClose={onClose}>
			<span className="flex h-11 w-11 items-center justify-center rounded-full bg-danger-tint text-[22px] font-extrabold text-danger">
				!
			</span>
			<h2 className="m-0 mt-3 text-[26px] font-extrabold tracking-[-0.03em]">
				{COPY.report.title}
			</h2>

			<div
				role="radiogroup"
				aria-label={COPY.report.title}
				className="mt-3.5 flex flex-col gap-1.5"
			>
				{REPORT_REASONS.map((option) => (
					<button
						key={option}
						type="button"
						role="radio"
						aria-checked={option === reason}
						onClick={() => setReason(option)}
						className={cn(
							"flex justify-between rounded-2xl px-[18px] py-3.5 text-[15px] font-medium",
							option === reason ? "bg-canvas" : "bg-transparent",
						)}
					>
						<span>{option}</span>
						<span className="text-brand">{option === reason ? "●" : ""}</span>
					</button>
				))}
			</div>

			<div className="mt-3.5 flex items-center justify-between text-[15px] font-medium">
				<span>{COPY.report.blockToo}</span>
				<Toggle label={COPY.report.blockToo} checked={block} onChange={setBlock} />
			</div>

			<div className="mt-5 flex gap-2">
				<Button variant="soft" className="flex-1 font-bold" onClick={onClose}>
					{COPY.report.cancel}
				</Button>
				<Button className="flex-[2]" onClick={() => onSubmit(reason, block)}>
					{COPY.report.submit}
				</Button>
			</div>
		</Sheet>
	);
}
