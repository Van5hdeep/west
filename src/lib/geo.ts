/**
 * "Nearby" for WEST: an in-person event within NEARBY_KM of the person, measured from the
 * coordinates the crawler geocoded. Events the crawler could not place fall back to a text match
 * on the person's city, district or state, so a fresh index still finds local events.
 */

export const NEARBY_KM = 200;

export type LatLng = { latitude: number; longitude: number };

/** Where the person is, as stored after they allow location access. */
export type NearPoint = LatLng & {
  city?: string | undefined;
  district?: string | undefined;
  state?: string | undefined;
  country?: string | undefined;
};

const EARTH_RADIUS_KM = 6371;
const rad = (deg: number) => (deg * Math.PI) / 180;

/** Great-circle distance in kilometres. */
export function distanceKm(a: LatLng, b: LatLng): number {
  const dLat = rad(b.latitude - a.latitude);
  const dLng = rad(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

type Placeable = {
  mode: string;
  location: string;
  city?: string | undefined;
  geo?: LatLng | null | undefined;
};

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function mentions(text: string, name: string | undefined) {
  const clean = name?.trim();
  if (!clean || clean.length < 3) return false;
  return new RegExp(`\\b${escape(clean)}\\b`, "i").test(text);
}

/** Distance to an event in km, or null when the event has no coordinates. */
export function eventDistanceKm(event: Placeable, near: LatLng): number | null {
  return event.geo ? distanceKm(near, event.geo) : null;
}

export function isNearby(event: Placeable, near: NearPoint | undefined, km = NEARBY_KM): boolean {
  if (!near || event.mode === "Online") return false;
  const distance = eventDistanceKm(event, near);
  if (distance !== null) return distance <= km;
  const text = `${event.location} ${event.city ?? ""}`;
  return [near.city, near.district, near.state].some((name) => mentions(text, name));
}
