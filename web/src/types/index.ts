export type Theme = "light" | "dark";

export type GenderPref = "male" | "female" | "random";

export type UserGender = "male" | "female" | "random";

export type PremiumPlanId = "week" | "month";

export interface PremiumState {
	active: boolean;
	plan: PremiumPlanId | null;
	expiresAt: string | null;
}

export type ReportReason =
	| "spam"
	| "inappropriate"
	| "harassment"
	| "underage"
	| "other";

export interface FeatureCard {
	kicker: string;
	title: string;
	body: string;
	premium?: boolean;
}

export interface GoogleProfile {
	id: string;
	name: string;
	email: string;
	picture: string | null;
	gender: UserGender | null;
	genderPref: GenderPref;
	premium: PremiumState;
}

export interface PremiumOrder {
	orderId: string;
	amountPaise: number;
	currency: string;
	keyId: string;
}

export interface PremiumPayment {
	orderId: string;
	paymentId: string;
	signature: string;
}

export type SocketGender = "male" | "female" | "other";

export type CallPhase = "idle" | "searching" | "matched" | "connected";

export type MediaState = "idle" | "requesting" | "ready" | "error";

export type CallRole = "initiator" | "responder";

export type MediaErrorCode = "media-denied" | "media-unavailable";

export type MatchEndReason =
	| "partner-left"
	| "partner-skipped"
	| "partner-disconnected"
	| "blocked";

export interface MatchFound {
	roomId: string;
	role: CallRole;
	partner: { gender: SocketGender };
	iceServers: RTCIceServer[];
}

export interface SearchStatus {
	position: number;
	waiting: number;
	online: number;
}

export interface StrangerMessage {
	id: string;
	text: string;
	timestamp: number;
	fromSelf: boolean;
}

export interface PartnerMedia {
	audio: boolean;
	video: boolean;
}

export type MediaKind = keyof PartnerMedia;
