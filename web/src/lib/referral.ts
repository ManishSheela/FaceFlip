import { REFERRAL_STORAGE_KEY } from "@/constants";

// The inviter's code is kept in the browser until the visitor signs up.
export function storeReferral(code: string): void {
	try {
		localStorage.setItem(REFERRAL_STORAGE_KEY, code);
	} catch {
		// Storage can be unavailable (private mode); the invite just won't carry over.
	}
}

export function getStoredReferral(): string | null {
	try {
		return localStorage.getItem(REFERRAL_STORAGE_KEY);
	} catch {
		return null;
	}
}

export function clearStoredReferral(): void {
	try {
		localStorage.removeItem(REFERRAL_STORAGE_KEY);
	} catch {
		// Nothing to clear.
	}
}

export function referralLink(code: string): string {
	return `${window.location.origin}/?ref=${encodeURIComponent(code)}`;
}
