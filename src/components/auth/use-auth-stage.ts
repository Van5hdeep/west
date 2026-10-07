import { createContext, useContext } from "react";

export type StagePhase = "idle" | "lifting";

/** What the auth screens can ask of the scene behind them (globe, wordmark, card). */
export type AuthStageApi = {
  /** Reduced motion, "Landing animation" off, or no WebGL: the scene is a still image. */
  staticMode: boolean;
  phase: StagePhase;
  /** True from warp() until settle(): a request is in flight, so guards must not navigate. */
  busy: boolean;
  /** Increments each time the card should shake. */
  shakeKey: number;
  /** Typing nudge: a short extra spin. */
  boost: (amount: number) => void;
  /** A field gained or lost focus. */
  focus: (on: boolean) => void;
  /** A request started: the globe spins up. */
  warp: () => void;
  /** The request failed or finished without signing in: back to calm. */
  settle: () => void;
  /** Success: the scene flies off. Resolves when it is time to navigate. */
  liftOff: () => Promise<void>;
  shake: () => void;
};

export const AuthStageContext = createContext<AuthStageApi | null>(null);

export function useAuthStage(): AuthStageApi {
  const ctx = useContext(AuthStageContext);
  if (!ctx) throw new Error("useAuthStage must be used inside <AuthStage>");
  return ctx;
}
