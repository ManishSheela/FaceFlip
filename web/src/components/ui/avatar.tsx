import { cn } from "@/lib/utils";

interface AvatarProps {
	name: string;
	size?: number;
	colorClass?: string;
}

export function Avatar({
	name,
	size = 28,
	colorClass = "bg-lime text-brand",
}: AvatarProps) {
	return (
		<span
			aria-hidden
			className={cn(
				"flex flex-none items-center justify-center rounded-full font-extrabold",
				colorClass,
			)}
			style={{ width: size, height: size, fontSize: size * 0.46 }}
		>
			{name.charAt(0).toUpperCase()}
		</span>
	);
}
