import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { resolveLocation } from "@/lib/api";
import type { NearPoint } from "@/lib/geo";

export const LOCATION_KEY = "west.location";

/** The person's location, kept only in this browser. */
export type StoredLocation = NearPoint & { label: string; updatedAt: string };

export type LocationStatus = "idle" | "locating" | "denied" | "unavailable";

type LocationContextValue = {
  location: StoredLocation | null;
  status: LocationStatus;
  /** False until storage has been read (after hydration). */
  ready: boolean;
  /** Asks the browser for the position (shows its permission prompt the first time). */
  request: () => Promise<StoredLocation | null>;
  clear: () => void;
};

const LocationContext = createContext<LocationContextValue | null>(null);

export function parseStoredLocation(raw: unknown): StoredLocation | null {
  if (!raw || typeof raw !== "object") return null;
  const value = raw as Record<string, unknown>;
  const latitude = Number(value["latitude"]);
  const longitude = Number(value["longitude"]);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  const text = (key: string) =>
    typeof value[key] === "string" && value[key] ? (value[key] as string) : undefined;
  return {
    latitude,
    longitude,
    city: text("city"),
    district: text("district"),
    state: text("state"),
    country: text("country"),
    label: text("label") ?? text("city") ?? "your location",
    updatedAt: text("updatedAt") ?? new Date(0).toISOString(),
  };
}

function readStored(): StoredLocation | null {
  try {
    const raw = localStorage.getItem(LOCATION_KEY);
    return raw ? parseStoredLocation(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

function currentPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) {
      reject(new Error("unavailable"));
      return;
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: false,
      maximumAge: 10 * 60_000,
      timeout: 15_000,
    });
  });
}

export function LocationProvider({ children }: { children: ReactNode }) {
  const [location, setLocation] = useState<StoredLocation | null>(null);
  const [status, setStatus] = useState<LocationStatus>("idle");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setLocation(readStored());
    setReady(true);
  }, []);

  const save = (next: StoredLocation | null) => {
    setLocation(next);
    try {
      if (next) localStorage.setItem(LOCATION_KEY, JSON.stringify(next));
      else localStorage.removeItem(LOCATION_KEY);
    } catch {
      /* storage unavailable */
    }
  };

  const request = useCallback(async () => {
    setStatus("locating");
    let position: GeolocationPosition;
    try {
      position = await currentPosition();
    } catch (error) {
      const denied = (error as GeolocationPositionError)?.code === 1;
      setStatus(denied ? "denied" : "unavailable");
      return null;
    }
    const { latitude, longitude } = position.coords;
    // The coordinates are what "Nearby" needs; the place name is only for labels.
    let place: Partial<StoredLocation> = {};
    try {
      place = await resolveLocation(latitude, longitude);
    } catch {
      /* keep the coordinates without a name */
    }
    const next: StoredLocation = {
      latitude: Math.round(latitude * 1000) / 1000,
      longitude: Math.round(longitude * 1000) / 1000,
      city: place.city,
      district: place.district,
      state: place.state,
      country: place.country,
      label: place.city ?? "your location",
      updatedAt: new Date().toISOString(),
    };
    save(next);
    setStatus("idle");
    return next;
  }, []);

  const clear = useCallback(() => {
    save(null);
    setStatus("idle");
  }, []);

  const value = useMemo(
    () => ({ location, status, ready, request, clear }),
    [location, status, ready, request, clear],
  );
  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
}

export function useUserLocation(): LocationContextValue {
  const ctx = useContext(LocationContext);
  if (!ctx) throw new Error("useUserLocation must be used inside <LocationProvider>");
  return ctx;
}
