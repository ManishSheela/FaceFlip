import {
	Camera,
	Crown,
	ShieldCheck,
	SkipForward,
	UserRound,
	Users,
	Zap,
	type LucideIcon,
} from "lucide-react";
import { PREMIUM_PLANS } from "./index";

export interface LandingCardContent {
	icon: LucideIcon;
	title: string;
	body: string;
	highlight?: boolean;
}

export const LANDING_HERO = {
	badge: "Free random video chat",
	headlineStart: "Meet someone new,",
	headlineAccent: "face to face.",
	body: "Tap once and get matched with a real person in seconds. No downloads, no profile to build.",
	cta: "Start chatting",
};

export const LANDING_TRUST_POINTS = [
	"Free as a guest",
	"Report & block built in",
	"18+ only",
];

export const AGE_CONFIRM_LABEL = "I confirm I'm 18 or older";
export const AGE_CONFIRM_REQUIRED = "Please confirm you're 18 or older to continue.";

export const LANDING_STEPS: LandingCardContent[] = [
	{
		icon: Camera,
		title: "Allow your camera",
		body: "Confirm you're an adult and let your browser use your camera and mic.",
	},
	{
		icon: Users,
		title: "Get matched instantly",
		body: "We pair you with someone who's online right now.",
	},
	{
		icon: SkipForward,
		title: "Skip any time",
		body: "Not feeling it? Hit Flip again and meet someone else.",
	},
];

export const LANDING_FEATURES: LandingCardContent[] = [
	{
		icon: ShieldCheck,
		title: "Moderated",
		body: "Report or block anyone in one tap. Every report is saved and reviewed.",
	},
	{
		icon: Zap,
		title: "Instant match",
		body: "Get connected with someone new in seconds, straight from your browser.",
	},
	{
		icon: UserRound,
		title: "No signup",
		body: "Jump in as a guest. Sign in only if you want to save preferences.",
	},
	{
		icon: Crown,
		title: "Gender filter",
		body: `Choose who you meet with a weekly or monthly pass, from ${PREMIUM_PLANS[0].priceLabel}.`,
		highlight: true,
	},
];

export const LANDING_FOOTER_NOTE = "18+ only. Be kind and respectful to everyone you meet.";
