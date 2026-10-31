import { cn } from "@/lib/utils";

interface ToggleProps {
	label: string;
	checked: boolean;
	onChange: (checked: boolean) => void;
}

export function Toggle({ label, checked, onChange }: ToggleProps) {
	return (
		<button
			type="button"
			role="switch"
			aria-checked={checked}
			aria-label={label}
			onClick={() => onChange(!checked)}
			className={cn(
				"relative h-7 w-12 flex-none rounded-full transition-colors",
				checked ? "bg-brand" : "bg-disabled",
			)}
		>
			<span
				className={cn(
					"absolute top-[3px] h-[22px] w-[22px] rounded-full bg-white transition-[left]",
					checked ? "left-[23px]" : "left-[3px]",
				)}
			/>
		</button>
	);
}
