import { useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

/**
 * True when the OS asks for reduced motion OR the in-app override
 * (`<html data-motion="reduce">`, set from Settings → Appearance) is on.
 */
export function useReducedMotionSafe(): boolean {
  const osPrefers = useReducedMotion() ?? false;
  const [override, setOverride] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const read = () => setOverride(root.dataset["motion"] === "reduce");
    read();
    const observer = new MutationObserver(read);
    observer.observe(root, { attributes: true, attributeFilter: ["data-motion"] });
    return () => observer.disconnect();
  }, []);

  return osPrefers || override;
}
