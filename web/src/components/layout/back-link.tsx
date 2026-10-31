import { COPY } from "@/constants";

export function BackLink({ onClick }: { onClick: () => void }) {
	return (
		<button
			type="button"
			onClick={onClick}
			className="self-start text-sm font-semibold text-cream hover:text-lime"
		>
			{COPY.back}
		</button>
	);
}
