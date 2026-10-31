import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const VARIANTS = {
	brand: "bg-brand text-lime hover:bg-brand-hover",
	soft: "bg-canvas text-ink hover:bg-hover",
	lime: "bg-lime text-brand hover:bg-lime-hover",
	cream: "bg-cream text-brand hover:opacity-85",
	outline: "border-[1.5px] border-cream text-cream hover:bg-cream/15",
	ghost: "text-muted hover:text-ink",
} as const;

const SIZES = {
	lg: "h-[54px] px-7 text-base font-extrabold",
	md: "h-12 px-7 font-bold",
	pill: "h-auto rounded-2xl px-3 py-1.5 text-xs font-semibold sm:px-3.5 sm:py-[6.5px] sm:text-[13px]",
} as const;

interface ButtonStyle {
	variant?: keyof typeof VARIANTS;
	size?: keyof typeof SIZES;
	block?: boolean;
	className?: string;
}

export function buttonClasses({
	variant = "brand",
	size = "lg",
	block = false,
	className,
}: ButtonStyle = {}) {
	return cn(
		"inline-flex items-center justify-center whitespace-nowrap transition-colors",
		size !== "pill" && "rounded-full",
		VARIANTS[variant],
		SIZES[size],
		block && "w-full",
		className,
	);
}

export interface ButtonProps
	extends ButtonHTMLAttributes<HTMLButtonElement>,
		ButtonStyle {}

export function Button({
	variant,
	size,
	block,
	className,
	type = "button",
	...props
}: ButtonProps) {
	return (
		<button
			type={type}
			className={buttonClasses({ variant, size, block, className })}
			{...props}
		/>
	);
}
