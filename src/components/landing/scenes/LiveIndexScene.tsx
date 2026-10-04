import { formatDistanceToNow } from "date-fns";
import { motion, useTransform, type MotionValue } from "motion/react";
import { useMemo } from "react";

import { Eyebrow, Scene, SceneLink } from "./Scene";
import { explore } from "../links";
import { useLandingData } from "../use-landing-data";

const FALLBACK_COUNT = 400;

export function LiveIndexScene() {
  const { status, events } = useLandingData();
  const count = status?.indexed ?? FALLBACK_COUNT;

  const ticker = useMemo(
    () =>
      [...events]
        .sort((a, b) => a.indexedMinutesAgo - b.indexedMinutesAgo)
        .slice(0, 14)
        .map((event) => ({ id: event.id, name: event.name, source: event.source })),
    [events],
  );

  return (
    <Scene id="live" height={160}>
      {(progress) => (
        <LiveIndexBody
          progress={progress}
          count={count}
          loaded={Boolean(status)}
          lastCrawl={status?.lastCrawl ?? null}
          ticker={ticker}
        />
      )}
    </Scene>
  );
}

type BodyProps = {
  progress: MotionValue<number>;
  count: number;
  loaded: boolean;
  lastCrawl: string | null;
  ticker: { id: string; name: string; source: string }[];
};

function LiveIndexBody({ progress, count, loaded, lastCrawl, ticker }: BodyProps) {
  const rolling = useTransform(progress, [0.05, 0.5], [0, count]);
  const text = useTransform(rolling, (v) => Math.round(v).toLocaleString("en-IN"));

  return (
    <div className="flex flex-col items-center text-center">
      <Eyebrow>Live index</Eyebrow>
      <h2
        className="mt-6"
        aria-label={loaded ? `${count} open hackathons, right now.` : "Open hackathons, right now."}
      >
        <span
          aria-hidden="true"
          className="block font-mono text-[clamp(80px,14vw,200px)] font-medium leading-[0.95] tracking-[-0.04em] text-foreground"
          style={{ textShadow: "0 0 60px var(--glow)" }}
        >
          <motion.span>{loaded ? text : "—"}</motion.span>
        </span>
        <span
          aria-hidden="true"
          className="mt-4 block font-display text-[clamp(22px,3vw,40px)] font-normal tracking-[-0.03em]"
        >
          open hackathons, right now.
        </span>
      </h2>
      <p className="mt-6 max-w-[52ch] text-[17px] leading-relaxed text-muted-foreground">
        WEST checks every source every three hours. Closed events disappear on their own.
      </p>
      {lastCrawl && (
        <p className="mt-3 font-mono text-[13px] text-muted-foreground">
          Last checked {formatDistanceToNow(new Date(lastCrawl), { addSuffix: true })}
        </p>
      )}
      <SceneLink label="Browse closing soon" {...explore({ sort: "Closing Soon" })} />

      {ticker.length > 0 && (
        <div
          className="mt-14 w-screen max-w-[1280px] overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]"
          aria-hidden="true"
        >
          <div className="flex w-max animate-[west-marquee_70s_linear_infinite] gap-3 whitespace-nowrap">
            {[...ticker, ...ticker].map((item, index) => (
              <span
                key={`${item.id}-${index}`}
                className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/5 px-4 py-2 text-[13px] text-foreground/85"
              >
                <span className="size-1.5 rounded-full bg-signal" />
                {item.name}
                <span className="font-mono text-[12px] text-muted-foreground">{item.source}</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
