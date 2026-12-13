import { simulatedProvider } from "./simulated";
import type { AiProvider } from "./types";

/** Swap this for a server-backed provider when real AI is introduced. */
export const ai: AiProvider = simulatedProvider;
export * from "./types";
