import type { Sticker } from "@/types";

export const STICKERS: Sticker[] = [
	{ text: "★", background: "#F5CE6B", shape: "circle", size: 64, x: 12, y: 19, rotate: -12 },
	{ text: "hi!", background: "#8FDDB8", shape: "pill", size: 54, x: 27, y: 15, rotate: 6 },
	{ text: "♥", background: "#F59DBB", shape: "circle", size: 60, x: 41, y: 21, rotate: 10 },
	{ text: "NEW", background: "#F59B6E", shape: "pill", size: 54, x: 7, y: 71, rotate: 12 },
	{ text: ":)", background: "#85CBEA", shape: "circle", size: 56, x: 50, y: 19, rotate: -8 },
	{ text: ":D", background: "#F5CE6B", shape: "square", size: 64, x: 21, y: 77, rotate: 14 },
	{ text: "wow", background: "#B2A6F5", shape: "pill", size: 54, x: 66, y: 11, rotate: -6 },
	{ text: "✦", background: "#F5CE6B", shape: "circle", size: 60, x: 56, y: 58, rotate: 8 },
	{ text: "18+", background: "#8FDDB8", shape: "circle", size: 64, x: 63, y: 90, rotate: -12 },
	{ text: "✿", background: "#8FDDB8", shape: "circle", size: 62, x: 14, y: 88, rotate: 12 },
	{ text: "omg", background: "#F5CE6B", shape: "pill", size: 54, x: 36, y: 71, rotate: 7 },
	{ text: "♪", background: "#F59B6E", shape: "square", size: 58, x: 75, y: 91, rotate: -14 },
	{ text: "ok", background: "#B2A6F5", shape: "pill", size: 54, x: 87, y: 89, rotate: 9 },
	{ text: "hey", background: "#85CBEA", shape: "pill", size: 54, x: 3, y: 17, rotate: -8 },
	{ text: "<3", background: "#F59DBB", shape: "square", size: 58, x: 45, y: 68, rotate: 11 },
];

export const STICKER_SCALE = 0.78;
export const STICKER_EDGE_Y = 86;
export const STICKER_COLUMN_START_Y = 6;
export const STICKER_COLUMN_STEP_Y = 11.5;
export const STICKER_COLUMN_LEFT_X = 2;
export const STICKER_COLUMN_RIGHT_X = 83;
export const STICKER_COLUMN_JITTER_X = 4;
