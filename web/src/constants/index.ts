import type {
	FeatureCard,
	GenderPref,
	MatchEndReason,
	MediaErrorCode,
	PremiumPlanId,
	SocketGender,
	ReportReason,
	Theme,
	UserGender,
} from "@/types";

export * from "./routes";

export const APP_NAME = "FaceFliip";

export const THEME_STORAGE_KEY = "faceflip-theme";

export const AGE_CONFIRMED_STORAGE_KEY = "faceflip-age-confirmed";

export const API_URL =
	process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export const REQUEST_TIMEOUT_MS = 15000;

export const SOCKET_RECONNECT_DELAY_MS = 1000;
export const SOCKET_RECONNECT_DELAY_MAX_MS = 10_000;
export const SOCKET_CONNECT_TIMEOUT_MS = 10_000;

export const RAZORPAY_CHECKOUT_SCRIPT_URL =
	"https://checkout.razorpay.com/v1/checkout.js";

export const PAYMENT_ERROR_MESSAGES = {
	unavailable: "Payments are unavailable right now. Please try again later.",
	checkoutFailed: "Couldn't open the payment window. Please try again.",
	verifyFailed:
		"We couldn't confirm your payment yet. If you were charged, premium will activate shortly.",
};

export const PROFILE_SAVE_ERROR =
	"Couldn't save your preference. Please try again.";

export const REPORT_AUTOCLOSE_MS = 1600;

export const MAX_CHAT_LENGTH = 500;

export const TYPING_IDLE_MS = 1500;

export const PEER_CONNECT_TIMEOUT_MS = 15_000;

export const VIDEO_MAX_BITRATE_BPS = 600_000;

export const MEDIA_CONSTRAINTS: MediaStreamConstraints = {
	video: {
		width: { ideal: 640 },
		height: { ideal: 480 },
		frameRate: { ideal: 24 },
	},
	audio: { echoCancellation: true, noiseSuppression: true },
};

export const MEDIA_ERROR_MESSAGES: Record<MediaErrorCode, string> = {
	"media-denied":
		"Camera and microphone access was blocked. Allow access to start matching.",
	"media-unavailable":
		"No camera or microphone was found. Connect a device and try again.",
};

export const PEER_CONNECTION_FAILED_MESSAGE =
	"Couldn't connect to that person. Finding someone new…";

export const MATCH_END_MESSAGES: Record<MatchEndReason, string> = {
	"partner-left": "Your match left.",
	"partner-skipped": "Your match moved on.",
	"partner-disconnected": "Your match disconnected.",
	blocked: "You blocked this user.",
};

export const GENDER_TO_SOCKET: Record<UserGender, SocketGender> = {
	male: "male",
	female: "female",
	random: "other",
};

export const FEATURE_CARDS: FeatureCard[] = [
	{
		kicker: "Safe",
		title: "Moderated",
		body: "Report and block tools keep every session respectful.",
	},
	{
		kicker: "Fast",
		title: "Instant match",
		body: "Get matched with someone new in seconds.",
	},
	{
		kicker: "Open",
		title: "No signup",
		body: "Jump in as a guest, no account needed.",
	},
	{
		kicker: "Premium",
		title: "Gender filter",
		body: "Choose who you meet with a weekly or monthly pass.",
		premium: true,
	},
];

export const GENDER_PREF_LABELS: Record<GenderPref, string> = {
	male: "Male",
	female: "Female",
	random: "Anyone",
};

export const GENDER_PREF_OPTIONS: { label: string; value: GenderPref }[] = (
	["male", "female", "random"] as const
).map((value) => ({ label: GENDER_PREF_LABELS[value], value }));

export const PREMIUM_GATED_GENDER_PREFS: GenderPref[] = ["male", "female"];

export const PREMIUM_PLANS: {
	id: PremiumPlanId;
	label: string;
	priceLabel: string;
	period: string;
	badge?: string;
}[] = [
	{ id: "week", label: "1 Week", priceLabel: "₹49", period: "/ week" },
	{
		id: "month",
		label: "1 Month",
		priceLabel: "₹149",
		period: "/ month",
		badge: "Best value",
	},
];

export const PREMIUM_PLAN_LABELS: Record<PremiumPlanId, string> = {
	week: "1 Week",
	month: "1 Month",
};

export const USER_GENDER_OPTIONS: { label: string; value: UserGender }[] = [
	{ label: "Male", value: "male" },
	{ label: "Female", value: "female" },
	{ label: "Random", value: "random" },
];

export const THEME_OPTIONS: { label: string; value: Theme }[] = [
	{ label: "Light", value: "light" },
	{ label: "Dark", value: "dark" },
];

export const AUTH_ERROR_MESSAGES: Record<string, string> = {
	cancelled: "Google sign-in was cancelled.",
	failed: "Couldn't complete Google sign-in. Please try again.",
};

export const REPORT_REASONS: { value: ReportReason; label: string }[] = [
	{ value: "spam", label: "Spam or advertising" },
	{ value: "inappropriate", label: "Inappropriate content" },
	{ value: "harassment", label: "Harassment" },
	{ value: "underage", label: "Underage user" },
	{ value: "other", label: "Other" },
];

export const GENDER_COLORS: Record<SocketGender, string> = {
	male: "#3b82f6",
	female: "#ec4899",
	other: "#eab308",
};

export const GENDER_BADGE_LABELS: Record<SocketGender, string> = {
	male: "Male",
	female: "Female",
	other: "Unspecified",
};
