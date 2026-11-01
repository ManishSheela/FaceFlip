import type { Gender, Perk, Plan, Preferences, ReportReason, ShowMe } from "@/types";

export const APP_NAME = "newfaces";

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export const ROUTES = {
	home: "/",
	login: "/login",
	premium: "/premium",
	chat: "/chat",
	admin: "/admin",
	forgotPassword: "/forgot-password",
	verifyEmail: "/verify-email",
	resetPassword: "/reset-password",
	terms: "/terms",
	privacy: "/privacy",
} as const;

export const STATS_POLL_MS = 15_000;
export const LONELY_SEARCH_AFTER_MS = 8_000;
export const REFERRAL_STORAGE_KEY = "newfaces_ref";

// Live hour (disabled): daily window when the community agrees to be online together.
// export const LIVE_HOUR = { startHour: 20, endHour: 22, timeZone: "Asia/Kolkata", label: "8–10 PM IST" };

export const TOAST_DURATION_MS = 2200;
export const GUEST_NUDGE_AT_NEXT = 3;
export const MAX_CHAT_LENGTH = 500;
export const PEER_CONNECT_TIMEOUT_MS = 15_000;
export const REPORT_TIMEOUT_MS = 5_000;

export const VIDEO_CONSTRAINTS = {
	auto: { width: { ideal: 640 }, height: { ideal: 480 } },
	hd: { width: { ideal: 1280 }, height: { ideal: 720 } },
} satisfies Record<string, MediaTrackConstraints>;

export const AUDIO_CONSTRAINTS: MediaTrackConstraints = {
	echoCancellation: true,
	noiseSuppression: true,
};

export const DEFAULT_PREFERENCES: Preferences = {
	gender: "Male",
	showMe: "Everyone",
	hd: false,
};

export const PREMIUM_BADGE = "Premium";
export const MIN_PASSWORD_LENGTH = 8;
export const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

export const GENDERS: Gender[] = ["Male", "Female", "Couple"];
export const SHOW_ME_OPTIONS: ShowMe[] = ["Everyone", "Women", "Men"];
export const REPORT_REASONS: ReportReason[] = [
	"Inappropriate content",
	"Harassment",
	"Under 18",
];

export const GENDER_SYMBOLS: Record<Gender, string> = {
	Male: "♂",
	Female: "♀",
	Couple: "⚭",
};

export const GENDER_BADGE_CLASSES: Record<Gender, string> = {
	Male: "bg-male",
	Female: "bg-female",
	Couple: "bg-brand",
};

export const IDLE_STAGE_BACKGROUND =
	"linear-gradient(160deg,#4A463F,#2A2823)";

export const QUICK_REPLIES = ["Hi!", "Where are you from?", "How is your day?"];

export const FREE_FEATURES = [
	"Random video chat",
	"Next and skip",
	"Text chat",
	"Mic and camera controls",
	"Report and block",
	"Auto video quality",
];

export const PREMIUM_FEATURES = [
	"Everything in Free",
	"Gender filter",
	"HD video",
	"Friends list",
];

export const PLANS: Plan[] = [
	{ id: "free", name: "Free", price: "₹0", per: "forever", tag: null, paid: false, features: FREE_FEATURES },
	{ id: "weekly", name: "Weekly", price: "₹19", per: "/ week", tag: "Try it", paid: true, features: PREMIUM_FEATURES },
	{ id: "monthly", name: "Monthly", price: "₹69", per: "/ month", tag: "Most popular", paid: true, features: PREMIUM_FEATURES },
];

export const STEPS = [
	{ title: "Pick who you are", body: "Choose Male, Female or Couple. No profile or sign-up needed." },
	{ title: "Press Start", body: "You are matched with a stranger on live video in seconds." },
	{ title: "Chat or press Next", body: "Talk, type, or skip to someone new whenever you like." },
];

export const PERKS: Perk[] = [
	{ title: "Instant matching", body: "Straight to video with no waiting room.", background: "#F5CE6B", glyph: "★", rotate: -8 },
	{ title: "Text chat alongside video", body: "Type a message without leaving the call.", background: "#85CBEA", glyph: ":)", rotate: -5 },
	{ title: "Friends", body: "Save people you click with and see when they're online. Premium.", background: "#B2A6F5", glyph: "+", rotate: -7 },
	{ title: "Report and block", body: "One tap to report someone and move on.", background: "#8FDDB8", glyph: "✓", rotate: 9 },
];

export const LOGIN_ERROR_MESSAGES: Record<string, string> = {
	unavailable: "Google sign-in isn't set up yet.",
	cancelled: "Google sign-in was cancelled.",
	failed: "Couldn't sign you in. Please try again.",
};

export const GUIDELINES = [
	"18+ only.",
	"No nudity or sexual content.",
	"No harassment or hate.",
	"Don't share personal details.",
	"Report anyone who breaks these rules.",
];

export const COPY = {
	landing: {
		headline: "Meet someone new.",
		subline: "Free video chat with a stranger.",
		cardTitle: "Ready when you are.",
		iAm: "I am",
		filters: "Filters",
		start: "Start",
		consent: "By starting you confirm you are 18+ and agree to the community guidelines.",
		friends: "Friends",
		joinPremium: "Join Premium",
		joinPremiumShort: "Premium",
		login: "Log in / Sign up",
		loginShort: "Log in",
		logout: "Log out",
		howItWorks: "How it works",
		stepsTitle: "Start talking in three steps",
		why: "Why newfaces",
		perksTitle: "Made for easy conversations",
		pricing: "Pricing",
		pricingTitle: "Simple pricing",
		pricingSub: "Start free. Upgrade any time, cancel any time.",
		guidelines: "Community guidelines",
		guidelinesTitle: "Keep it friendly",
		guidelinesSub: "Everyone here is a real person. Help keep newfaces a good place to talk.",
		liveNow: (online: number) =>
			online === 1 ? "1 person online now" : `${online} people online now`,
		liveEmpty: "Be one of the first in today",
		// Live hour copy (disabled):
		// liveHourOn: (label: string) => `Live hour is on · ${label}`,
		// liveHourNext: (label: string) => `Live hour every day · ${label}`,
		// liveHourBlurb: "Everyone shows up together, so you meet someone right away.",
		// waitlistTitle: "Get a reminder before live hour",
		// waitlistPlaceholder: "Email address",
		// waitlistJoin: "Remind me",
		// waitlistDone: "You're on the list. We'll email you.",
		// waitlistFailed: "Couldn't save that. Check the email and try again.",
		referralTitle: (hours: number) => `Invite a friend, you both get ${hours} hours of Premium`,
		referralBlurb: (hours: number) =>
			`Share your link. When a friend signs up, you each get ${hours} hours of Premium: gender filter, HD and friends.`,
		referralGuestBlurb: (hours: number) =>
			`Create a free account to get your invite link. You and each friend who joins get ${hours} hours of Premium.`,
		referralInvited: (hours: number) =>
			`A friend invited you. Sign up now to get ${hours} hours of Premium.`,
		referralSignUp: "Sign up to get your link",
		referralCopy: "Copy link",
		referralCopied: "Link copied",
		referralShare: "Share",
		referralJoined: (joined: number, limit: number) => `${joined} of ${limit} friends joined`,
		referralPremiumLeft: (hours: number) => `Premium active · ${hours} hours left`,
		referralEarned: (hours: number) => `Welcome! You got ${hours} hours of Premium.`,
		terms: "Terms",
		privacy: "Privacy",
		footerNote: "18+ only · Be respectful · Report anyone who breaks the community guidelines",
	},
	auth: {
		title: "Log in or sign up",
		subtitle: "New here? We'll create your account.",
		google: "Continue with Google",
		orEmail: "or with email",
		email: "Email address",
		password: "Password",
		continue: "Continue",
		guest: "Continue as guest instead",
		invalidEmail: "Enter a valid email",
		weakPassword: `Password needs ${MIN_PASSWORD_LENGTH}+ characters`,
		wrongPassword: "Wrong password for this email. If you signed up with Google, use Continue with Google.",
		failed: "Something went wrong. Please try again.",
		forgot: "Forgot password?",
		forgotTitle: "Reset your password",
		forgotSubtitle: "Enter your email and we'll send you a link to choose a new password.",
		sendLink: "Send reset link",
		linkSent: "If an account exists for that email, a reset link is on its way. It works for 60 minutes.",
		backToLogin: "Back to log in",
		resetTitle: "Choose a new password",
		newPassword: "New password",
		resetPassword: "Save password",
		resetMissing: "This reset link is invalid or has expired.",
		resetDone: "Password updated. You're logged in.",
		requestNewLink: "Request a new link",
		verifyBanner: "Verify your email to keep your account safe. We sent a link to your inbox.",
		verifyResend: "Resend email",
		verifyResent: "Verification email sent.",
		verifyToEarn: (hours: number) =>
			`Account created. Verify your email to get your ${hours} hours of Premium.`,
		verifyTitle: "Verifying your email",
		verifyDone: "Your email is verified.",
		verifyBonus: (hours: number) => `You and your friend each got ${hours} hours of Premium.`,
		verifyFailed: "This verification link is invalid or has expired. Log in and request a new one.",
		goHome: "Go to home",
	},
	premium: {
		title: "Choose your plan",
		subtitle: "Start free. Upgrade any time, cancel any time.",
		continueFree: "Continue with Free",
		join: (price: string) => `Join Premium · ${price}`,
		active: "Premium is active",
		unavailable: "Payments aren't available yet.",
		unlock: "Unlock gender filter and HD",
		from: "From ₹19 / week",
	},
	chat: {
		searching: "Hunting for magic…",
		found: "Found someone…",
		searchingSub: "Usually under 10 seconds",
		lonelyTitle: "You're one of the first here",
		lonelySub: "Not many people are online right now. Invite a friend and you can both jump in, or keep waiting.",
		// lonelyLive: (label: string) => `Most people join during live hour: ${label}.`,
		invite: "Invite a friend",
		inviteCopied: "Link copied. Send it to a friend.",
		inviteText: "Come video chat with me on newfaces",
		inviteReferralText: (hours: number) =>
			`Join me on newfaces and we both get ${hours} hours of Premium`,
		onlineNow: (online: number) => `${online} online`,
		bannedTitle: "You're on a break",
		bannedSub: "Several people reported you, so chat is paused for 24 hours.",
		goHome: "Back to home",
		connectingSub: "Connecting",
		connectionLost: "Connection lost",
		connectionLostSub: "Check your network and try again.",
		mediaTitle: "Allow camera and microphone",
		mediaSub: "Waiting for your browser's permission prompt.",
		blockedTitle: "Camera is blocked",
		blockedSub: "Allow camera and microphone in your browser settings, then try again.",
		tryAgain: "Try again",
		reconnect: "Reconnect",
		partnerLeft: "Your partner left. Press Next.",
		chipSearching: "Searching",
		chipConnecting: "Connecting",
		chipDisconnected: "Disconnected",
		chipWaiting: "Waiting",
		chipConnected: (gender: Gender) => `Connected to ${gender}`,
		friendRequest: (name: string) => `${name} wants to be friends`,
		accept: "Accept",
		decline: "Decline",
		friends: "Friends",
		report: "Report",
		you: "You",
		stranger: "Stranger",
		cameraOff: "Camera off",
		muted: "You · Muted",
		next: "Next →",
		chatTitle: "Chat",
		close: "Close",
		chatHint: "You're connected. Say hi.",
		messagePlaceholder: "Type a message",
		send: "Send",
	},
	friends: {
		title: "Friends",
		empty: "No friends yet. Tap the add friend button during a chat to send a request.",
		online: "Online",
		offline: "Offline",
		requests: "Requests",
		loadFailed: "Couldn't load your friends.",
		retry: "Try again",
		loading: "Loading…",
	},
	filters: {
		title: "Filters",
		subtitle: "Choose who you meet and how it looks.",
		showMe: "Show me",
		showMeHint: "Gender you want to be matched with",
		quality: "Video quality",
		qualityHint: "Auto adjusts to your connection",
		applyInChat: "Apply and find someone",
		save: "Save",
	},
	nudge: {
		title: "Enjoying newfaces?",
		body: "Create a free account to save your settings, or go Premium for gender filters and HD video.",
		create: "Create account",
		dismiss: "Keep chatting as guest",
	},
	report: {
		title: "Report this person",
		blockToo: "Also block this person",
		cancel: "Cancel",
		submit: "Submit and skip",
	},
	back: "← Back",
	toasts: {
		waitUntilConnected: "Wait until you are connected",
		alreadyFriend: "Already in your friends",
		requestSent: "Friend request sent",
		partnerGuest: "This person is a guest",
		friendAccepted: (name: string) => `${name} accepted your friend request`,
		nowFriends: (name: string) => `You and ${name} are now friends`,
		friendRespondFailed: "Couldn't update that request.",
		connectFailed: "Couldn't connect. Finding someone new…",
		saveFailed: "Couldn't save your settings.",
		reported: "Report sent",
		reportedAndBlocked: "Reported and blocked",
		reportFailed: "Couldn't send your report. Please try again.",
		logoutFailed: "Couldn't log you out. Please try again.",
	},
};
