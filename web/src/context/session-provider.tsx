"use client";

import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useRef,
	useState,
	type ReactNode,
} from "react";
import { COPY, DEFAULT_PREFERENCES } from "@/constants";
import { useToast } from "@/context/toast-provider";
import { api } from "@/lib/api";
import { clearStoredReferral, getStoredReferral } from "@/lib/referral";
import type { Preferences, User } from "@/types";

type SessionStatus = "loading" | "ready";

interface SessionValue {
	user: User | null;
	status: SessionStatus;
	isPremium: boolean;
	preferences: Preferences;
	ageConfirmed: boolean;
	setAgeConfirmed: (confirmed: boolean) => void;
	updatePreferences: (patch: Partial<Preferences>) => void;
	signIn: (email: string, password: string) => Promise<string | null>;
	resetPassword: (token: string, password: string) => Promise<string | null>;
	signOut: () => Promise<void>;
}

const SessionContext = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
	const showToast = useToast();
	const [user, setUser] = useState<User | null>(null);
	const [status, setStatus] = useState<SessionStatus>("loading");
	const [guestPreferences, setGuestPreferences] = useState(DEFAULT_PREFERENCES);
	const [ageConfirmed, setAgeConfirmed] = useState(false);
	const userRef = useRef(user);

	useEffect(() => {
		userRef.current = user;
	}, [user]);

	useEffect(() => {
		let cancelled = false;
		api.fetchSession().then((fetched) => {
			if (cancelled) return;
			setUser(fetched);
			setStatus("ready");
		});
		return () => {
			cancelled = true;
		};
	}, []);

	const updatePreferences = useCallback(
		(patch: Partial<Preferences>) => {
			const current = userRef.current;
			if (!current) {
				setGuestPreferences((preferences) => ({ ...preferences, ...patch }));
				return;
			}

			setUser({ ...current, ...patch });
			api.updateProfile(patch).then((saved) => {
				if (saved) {
					setUser(saved);
					return;
				}
				setUser(current);
				showToast(COPY.toasts.saveFailed);
			});
		},
		[showToast],
	);

	const signIn = useCallback(async (email: string, password: string) => {
		let result = await api.authenticate("login", email, password);
		if (result && "error" in result && result.status === 401) {
			result = await api.authenticate("signup", email, password, getStoredReferral());
			if (result && "error" in result && result.status === 409) return COPY.auth.wrongPassword;
		}
		if (!result || "error" in result) return result?.error || COPY.auth.failed;
		setUser(result.user);
		if (result.referralBonusHours > 0) {
			clearStoredReferral();
			showToast(COPY.landing.referralEarned(result.referralBonusHours));
		}
		return null;
	}, [showToast]);

	const resetPassword = useCallback(async (token: string, password: string) => {
		const result = await api.resetPassword(token, password);
		if (!result?.ok) return result?.error || COPY.auth.failed;
		setUser(result.data.user);
		return null;
	}, []);

	const signOut = useCallback(async () => {
		if (!(await api.logout())) {
			showToast(COPY.toasts.logoutFailed);
			return;
		}
		setUser(null);
		setGuestPreferences(DEFAULT_PREFERENCES);
	}, [showToast]);

	const value = useMemo<SessionValue>(
		() => ({
			user,
			status,
			isPremium: user?.premium ?? false,
			preferences: user
				? { gender: user.gender, showMe: user.showMe, hd: user.hd }
				: guestPreferences,
			ageConfirmed,
			setAgeConfirmed,
			updatePreferences,
			signIn,
			resetPassword,
			signOut,
		}),
		[user, status, guestPreferences, ageConfirmed, updatePreferences, signIn, resetPassword, signOut],
	);

	return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
	const session = useContext(SessionContext);
	if (!session) throw new Error("useSession must be used within a <SessionProvider>");
	return session;
}
