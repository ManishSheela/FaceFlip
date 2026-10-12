import type { Config } from "tailwindcss";

const config: Config = {
	darkMode: ["selector", '[data-theme="dark"]'],
	content: ["./src/**/*.{ts,tsx}"],
	theme: {
		extend: {
			colors: {
				bg: "var(--color-bg)",
				surface: "var(--color-surface)",
				text: "var(--color-text)",
				divider: "var(--color-divider)",
				"on-accent": "var(--color-on-accent)",
				accent: {
					DEFAULT: "var(--color-accent)",
					100: "var(--color-accent-100)",
					200: "var(--color-accent-200)",
					400: "var(--color-accent-400)",
					600: "var(--color-accent-600)",
					700: "var(--color-accent-700)",
					800: "var(--color-accent-800)",
					900: "var(--color-accent-900)",
				},
				green: "var(--color-green)",
				red: "var(--color-red)",
				amber: "var(--color-amber)",
				"amber-tint": "var(--color-amber-tint)",
				neutral: {
					100: "var(--color-neutral-100)",
					200: "var(--color-neutral-200)",
					800: "var(--color-neutral-800)",
					900: "var(--color-neutral-900)",
				},
				"call-bg": "var(--color-call-bg)",
				"call-surface": "var(--color-call-surface)",
				"call-divider": "var(--color-call-divider)",
				"call-panel": "var(--color-call-panel)",
				"call-muted": "var(--color-call-muted)",
			},
			fontFamily: {
				heading: ["var(--font-heading)"],
				body: ["var(--font-body)"],
			},
			borderRadius: {
				sm: "var(--radius-sm)",
				md: "var(--radius-md)",
				lg: "var(--radius-lg)",
				pill: "var(--radius-pill)",
			},
			boxShadow: {
				"elev-sm": "var(--shadow-sm)",
				"elev-md": "var(--shadow-md)",
				"elev-lg": "var(--shadow-lg)",
				"elev-cta": "var(--shadow-cta)",
			},
			keyframes: {
				gradientShift: {
					"0%, 100%": { backgroundPosition: "0% 50%" },
					"50%": { backgroundPosition: "100% 50%" },
				},
				fadeSlideIn: {
					from: { opacity: "0", transform: "translateY(7px)" },
					to: { opacity: "1", transform: "translateY(0)" },
				},
			},
			animation: {
				"gradient-shift": "gradientShift 9s ease-in-out infinite",
				"fade-slide-in": "fadeSlideIn 0.35s ease both",
			},
		},
	},
	plugins: [require("tailwindcss-animate")],
};

export default config;
