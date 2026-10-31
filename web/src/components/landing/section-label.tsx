import { cn } from "@/lib/utils";

interface SectionLabelProps {
	children: string;
	tone: "lime" | "brand";
}

export function SectionLabel({ children, tone }: SectionLabelProps) {
	return (
		<span
			className={cn(
				"inline-block rounded-[9px] px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.08em]",
				tone === "lime" ? "bg-lime text-brand" : "bg-brand text-lime",
			)}
		>
			{children}
		</span>
	);
}
