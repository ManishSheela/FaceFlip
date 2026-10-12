import { IS_PRODUCTION } from "./constants.js";

export function debugLog(...args) {
  if (!IS_PRODUCTION) console.log(...args);
}
