export type Gender = "Male" | "Female" | "Couple";

export type ShowMe = "Everyone" | "Women" | "Men";

export type ReportReason = "Inappropriate content" | "Harassment" | "Under 18";

export type AuthMode = "signup" | "login";

export type PlanId = "free" | "weekly" | "monthly";

export type StickerShape = "circle" | "pill" | "square";

export type CallPhase =
	| "media"
	| "blocked"
	| "searching"
	| "connecting"
	| "connected"
	| "left"
	| "banned"
	| "offline";

export type CallRole = "initiator" | "responder";

export type FriendState = "none" | "sent" | "incoming" | "friends";

export interface User {
	id: string;
	name: string;
	gender: Gender;
	showMe: ShowMe;
	hd: boolean;
	premium: boolean;
	isAdmin: boolean;
	emailVerified: boolean;
	premiumHoursLeft: number;
	referral: Referral;
}

export interface Referral {
	code: string;
	rewardHours: number;
	joined: number;
	limit: number;
}

export interface Preferences {
	gender: Gender;
	showMe: ShowMe;
	hd: boolean;
}

export interface MatchPartner {
	gender: Gender;
	signedIn: boolean;
}

export interface MatchFound {
	roomId: string;
	role: CallRole;
	partner: MatchPartner;
	iceServers: RTCIceServer[];
}

export interface PeerSignal {
	roomId: string;
	description?: RTCSessionDescriptionInit;
	candidate?: RTCIceCandidateInit;
}

export interface ChatMessage {
	id: string;
	text: string;
	fromSelf: boolean;
}

export interface CallFriend {
	state: FriendState;
	friendshipId: string | null;
	name: string | null;
}

export interface FriendStatePayload {
	friendshipId: string;
	state: Exclude<FriendState, "none">;
	name: string | null;
}

export interface FriendAcceptedPayload {
	friendshipId: string;
	name: string;
}

export interface Friend {
	friendshipId: string;
	name: string;
	online: boolean;
}

export interface FriendRequest {
	friendshipId: string;
	name: string;
}

export interface FriendsList {
	friends: Friend[];
	requests: FriendRequest[];
}

export interface Sticker {
	text: string;
	background: string;
	shape: StickerShape;
	size: number;
	x: number;
	y: number;
	rotate: number;
}

export interface Plan {
	id: PlanId;
	name: string;
	price: string;
	per: string;
	tag: string | null;
	paid: boolean;
	features: string[];
}

export interface Perk {
	title: string;
	body: string;
	background: string;
	glyph: string;
	rotate: number;
}

export interface SelectOption<T extends string> {
	value: T;
	label: string;
	badge?: string;
	locked?: boolean;
}
