import type { City } from "./weather";
function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}
export function cityFromCoordinates(
  data: unknown,
  latitude: number,
  longitude: number,
): City {
  const record =
    data && typeof data === "object" ? (data as Record<string, unknown>) : {};
  const name =
    text(record.city) ||
    text(record.locality) ||
    text(record.principalSubdivision);
  if (record.error || !name) throw new Error("Place name unavailable");
  return { name, country: text(record.countryName), latitude, longitude };
}
export function coordinateFallback(latitude: number, longitude: number): City {
  return {
    name: `${Math.abs(latitude).toFixed(2)}° ${latitude < 0 ? "S" : "N"}, ${Math.abs(longitude).toFixed(2)}° ${longitude < 0 ? "W" : "E"}`,
    country: "Place name unavailable",
    latitude,
    longitude,
  };
}
/** User-approved, browser-only lookup after an explicit GPS button click. */
export async function resolveLocation(
  latitude: number,
  longitude: number,
  signal: AbortSignal,
): Promise<City> {
  const url = new URL(
    "https://api.bigdatacloud.net/data/reverse-geocode-client",
  );
  url.search = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    localityLanguage: "en",
  }).toString();
  const response = await fetch(url, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(8000)]),
  });
  if (!response.ok) throw new Error("Place name unavailable");
  return cityFromCoordinates(await response.json(), latitude, longitude);
}
