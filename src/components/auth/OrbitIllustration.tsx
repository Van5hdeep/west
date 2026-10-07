import { useAuthStage } from "./use-auth-stage";

/**
 * The landing page's two faint orbits in miniature, with a glowing envelope circling the outer
 * one. Still (parked at the top of the orbit) when motion is reduced.
 */
export function OrbitIllustration({ pulse = false }: { pulse?: boolean }) {
  const { staticMode } = useAuthStage();
  const orbit = "M20,70 a120,40 0 1,0 240,0 a120,40 0 1,0 -240,0";

  return (
    <svg
      viewBox="0 0 280 140"
      aria-hidden="true"
      className="mx-auto h-[120px] w-[240px] text-signal"
    >
      <path id="west-orbit-path" d={orbit} fill="none" stroke="white" strokeOpacity="0.1" />
      <ellipse cx="140" cy="70" rx="86" ry="26" fill="none" stroke="white" strokeOpacity="0.07" />
      <circle cx="140" cy="70" r="3" fill="currentColor" opacity="0.7">
        {pulse && !staticMode && (
          <animate attributeName="r" values="3;7;3" dur="1.6s" repeatCount="indefinite" />
        )}
      </circle>
      <g
        transform={staticMode ? "translate(140 30)" : undefined}
        style={{ filter: "drop-shadow(0 0 8px oklch(0.86 0.21 140 / 0.7))" }}
      >
        {!staticMode && (
          <animateMotion dur="7s" repeatCount="indefinite" rotate="0">
            <mpath href="#west-orbit-path" />
          </animateMotion>
        )}
        <circle r="16" fill="oklch(0.86 0.21 140 / 0.16)" stroke="currentColor" strokeWidth="1" />
        <rect x="-7" y="-5" width="14" height="10" rx="2" fill="none" stroke="currentColor" />
        <polyline
          points="-7,-4 0,1 7,-4"
          fill="none"
          stroke="currentColor"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}
