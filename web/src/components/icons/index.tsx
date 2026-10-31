import type { ReactNode } from "react";

interface IconProps {
	size?: number;
	strokeWidth?: number;
}

function Icon({
	size = 20,
	strokeWidth = 2,
	children,
}: IconProps & { children: ReactNode }) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth={strokeWidth}
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden
		>
			{children}
		</svg>
	);
}

export function MicIcon(props: IconProps) {
	return (
		<Icon {...props}>
			<rect x="9" y="3" width="6" height="12" rx="3" />
			<path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
		</Icon>
	);
}

export function CameraIcon(props: IconProps) {
	return (
		<Icon {...props}>
			<rect x="3" y="6" width="13" height="12" rx="3" />
			<path d="M16 10l5-3v10l-5-3" />
		</Icon>
	);
}

export function ChatIcon(props: IconProps) {
	return (
		<Icon {...props}>
			<path d="M4 5h16v11H10l-4 4v-4H4z" />
		</Icon>
	);
}

export function AddFriendIcon(props: IconProps) {
	return (
		<Icon {...props}>
			<circle cx="9" cy="8" r="3.5" />
			<path d="M2.5 20a6.5 6.5 0 0 1 13 0M18 8v6M15 11h6" />
		</Icon>
	);
}

export function FriendsIcon(props: IconProps) {
	return (
		<Icon strokeWidth={2.2} {...props}>
			<circle cx="9" cy="8" r="3.5" />
			<path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5" />
		</Icon>
	);
}

export function FilterIcon(props: IconProps) {
	return (
		<Icon {...props}>
			<path d="M4 7h16M7 12h10M10 17h4" />
		</Icon>
	);
}

export function SendIcon(props: IconProps) {
	return (
		<Icon strokeWidth={2.4} {...props}>
			<path d="M5 12h14M13 6l6 6-6 6" />
		</Icon>
	);
}

export function CloseIcon(props: IconProps) {
	return (
		<Icon strokeWidth={2.4} {...props}>
			<path d="M6 6l12 12M18 6L6 18" />
		</Icon>
	);
}

export function FlagIcon(props: IconProps) {
	return (
		<Icon strokeWidth={2.2} {...props}>
			<path d="M6 21V4M6 4h12l-2.5 4.5L18 13H6" />
		</Icon>
	);
}
