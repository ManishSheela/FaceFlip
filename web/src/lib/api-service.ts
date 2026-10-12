import { API_URL } from "@/constants";
import { axios } from "@/lib/axios";
import type {
	GenderPref,
	GoogleProfile,
	PremiumOrder,
	PremiumPayment,
	PremiumPlanId,
	UserGender,
} from "@/types";

interface UserResponse {
	user: GoogleProfile;
}

export interface ProfilePatch {
	gender?: UserGender;
	genderPref?: GenderPref;
}

export const ApiService = {
	async fetchSession() {
		const { data } = await axios.get<UserResponse>("/auth/me");
		return data?.user ?? null;
	},

	async updateProfile(patch: ProfilePatch) {
		const { data } = await axios.patch<UserResponse>("/auth/me", patch);
		return data?.user ?? null;
	},

	async logout() {
		await axios.post("/auth/logout");
	},

	async createPremiumOrder(plan: PremiumPlanId) {
		const { data } = await axios.post<PremiumOrder>("/premium/orders", { plan });
		return data;
	},

	async verifyPremiumPayment(payment: PremiumPayment) {
		const { data } = await axios.post<UserResponse>("/premium/verify", payment);
		return data?.user ?? null;
	},
};

export function startGoogleLogin() {
	window.location.href = `${API_URL}/auth/google`;
}
