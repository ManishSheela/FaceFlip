import { cn } from "@/lib/utils";
import type { SelectOption } from "@/types";

interface SegmentedProps<T extends string> {
	label: string;
	options: SelectOption<T>[];
	value: T;
	onChange: (value: T) => void;
	tall?: boolean;
}

export function Segmented<T extends string>({
	label,
	options,
	value,
	onChange,
	tall = false,
}: SegmentedProps<T>) {
	return (
		<div
			role="group"
			aria-label={label}
			className="flex rounded-3xl bg-canvas p-1"
		>
			{options.map((option) => {
				const selected = option.value === value;
				return (
					<button
						key={option.value}
						type="button"
						aria-pressed={selected}
						disabled={option.locked}
						onClick={() => onChange(option.value)}
						className={cn(
							"flex flex-1 items-center justify-center gap-1.5 rounded-[20px] text-sm transition-colors",
							tall ? "h-[46px] font-bold" : "h-[42px] font-semibold",
							selected ? "bg-white text-ink" : "bg-transparent text-muted",
							option.locked && "text-faint",
						)}
					>
						{option.label}
						{option.badge && (
							<span className="rounded-lg bg-lime px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.04em] text-brand">
								{option.badge}
							</span>
						)}
					</button>
				);
			})}
		</div>
	);
}
