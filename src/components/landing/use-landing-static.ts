import { useReducedMotionSafe } from "@/components/motion/use-reduced-motion-safe";
import { usePreferences } from "@/lib/preferences-store";

/** True when the landing should be still: reduced motion, or "Landing animation" switched off. */
export function useLandingStatic(): boolean {
  const reduced = useReducedMotionSafe();
  const { prefs } = usePreferences();
  return reduced || !prefs.landingAnimation;
}
