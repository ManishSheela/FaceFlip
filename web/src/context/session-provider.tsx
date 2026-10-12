"use client";

import {
	createContext,
	useEffect,
	useMemo,
	useRef,
	useState,
	type ReactNode,
} from "react";
import { toast } from "sonner";
import {
	PAYMENT_ERROR_MESSAGES,
	PREMIUM_PLAN_LABELS,
	PROFILE_SAVE_ERROR,
} from "@/constants";
import { ApiService, type ProfilePatch } from "@/lib/api-service";
import { openRazorpayCheckout } from "@/lib/razorpay";
import type {
	GenderPref,
	GoogleProfile,
	PremiumPlanId,
	UserGender,
} from "@/types";

type SessionStatus = "loading" | "authenticated" | "guest";

export interface SessionState {
	user: GoogleProfile | null;
	status: SessionStatus;
	isAuthenticated: boolean;
	profileName: string;
	profileEmail: string;
	genderPref: GenderPref;
	userGender: UserGender | null;
	isPremium: boolean;
	premiumPlan: PremiumPlanId | null;
	premiumExpiresAt: string | null;
}

export interface SessionActions {
	setGenderPref: (pref: GenderPref) => void;
	setUserGender: (gender: UserGender) => void;
	purchasePremium: (plan: PremiumPlanId) => Promise<void>;
	signOut: () => Promise<void>;
}

export const SessionStateContext = createContext<SessionState | null>(null);
export const SessionActionsContext = createContext<SessionActions | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
	const [user, setUser] = useState<GoogleProfile | null>(null);
	const [status, setStatus] = useState<SessionStatus>("loading");
	const [guestGender, setGuestGender] = useState<UserGender | null>(null);

	const userRef = useRef(user);
	userRef.current = user;

	useEffect(() => {
		let cancelled = false;
		ApiService.fetchSession().then((fetched) => {
			if (cancelled) return;
			setUser(fetched);
			setStatus(fetched ? "authenticated" : "guest");
		});
		return () => {
			cancelled = true;
		};
	}, []);

	const state = useMemo<SessionState>(
		() => ({
			user,
			status,
			isAuthenticated: user !== null,
			profileName: user?.name ?? "",
			profileEmail: user?.email ?? "",
			genderPref: user?.genderPref ?? "random",
			userGender: user ? user.gender : guestGender,
			isPremium: user?.premium.active ?? false,
			premiumPlan: user?.premium.plan ?? null,
			premiumExpiresAt: user?.premium.expiresAt ?? null,
		}),
		[user, status, guestGender],
	);

	const actions = useMemo<SessionActions>(() => {
		const saveProfile = async (patch: ProfilePatch) => {
			const saved = await ApiService.updateProfile(patch);
			if (saved) setUser(saved);
			else toast.error(PROFILE_SAVE_ERROR);
		};

		return {
			setGenderPref: (genderPref) => {
				if (userRef.current) void saveProfile({ genderPref });
			},
			setUserGender: (gender) => {
				if (userRef.current) void saveProfile({ gender });
				else setGuestGender(gender);
			},
			purchasePremium: async (plan) => {
				const current = userRef.current;
				if (!current) return;

				const order = await ApiService.createPremiumOrder(plan);
				if (!order) {
					toast.error(PAYMENT_ERROR_MESSAGES.unavailable);
					return;
				}

				let payment;
				try {
					payment = await openRazorpayCheckout(order, {
						description: PREMIUM_PLAN_LABELS[plan],
						prefill: { name: current.name, email: current.email },
					});
				} catch {
					toast.error(PAYMENT_ERROR_MESSAGES.checkoutFailed);
					return;
				}
				if (!payment) return;

				const saved = await ApiService.verifyPremiumPayment(payment);
				if (saved) setUser(saved);
				else toast.error(PAYMENT_ERROR_MESSAGES.verifyFailed);
			},
			signOut: async () => {
				if (userRef.current) await ApiService.logout();
				setUser(null);
				setStatus("guest");
				setGuestGender(null);
			},
		};
	}, []);

	return (
		<SessionStateContext.Provider value={state}>
			<SessionActionsContext.Provider value={actions}>
				{children}
			</SessionActionsContext.Provider>
		</SessionStateContext.Provider>
	);
}
