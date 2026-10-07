import { LoaderCircle, MapPinOff, Navigation } from "lucide-react";

import { Button } from "@/components/ui/button";
import { NEARBY_KM } from "@/lib/geo";
import type { Scope } from "@/lib/hottest";

type NearbyEmptyProps =
  | {
      kind: "no-location";
      locating: boolean;
      onScope: (scope: Scope) => void;
    }
  | {
      kind: "nothing-near";
      place: string | undefined;
      onScope: (scope: Scope) => void;
    };

/** Nearby with no location yet, or with nothing in range: offer the wider scopes. */
export function NearbyEmpty(props: NearbyEmptyProps) {
  const noLocation = props.kind === "no-location";
  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border bg-surface px-6 py-16 text-center">
      <span className="inline-flex size-12 items-center justify-center rounded-full bg-card text-muted-foreground">
        {noLocation ? <Navigation className="size-5" /> : <MapPinOff className="size-5" />}
      </span>
      <h2 className="font-display text-[20px] font-normal tracking-[-0.02em]">
        {noLocation
          ? "Turn on location to see what's near you"
          : `Nothing within ${NEARBY_KM} km of ${props.place ?? "you"} yet`}
      </h2>
      <p className="max-w-md text-[14px] text-muted-foreground">
        {noLocation
          ? "Your location stays in this browser and is only used to sort hackathons by distance."
          : "New events are added every few hours. Meanwhile, look a little wider."}
      </p>
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        {noLocation && (
          <Button onClick={() => props.onScope("nearby")} disabled={props.locating}>
            {props.locating ? <LoaderCircle className="animate-spin" /> : <Navigation />}
            Use my location
          </Button>
        )}
        <Button
          variant={noLocation ? "secondary" : "default"}
          onClick={() => props.onScope("india")}
        >
          Show India
        </Button>
        <Button variant="secondary" onClick={() => props.onScope("world")}>
          Show worldwide
        </Button>
      </div>
    </div>
  );
}
