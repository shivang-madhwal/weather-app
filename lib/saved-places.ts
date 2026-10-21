import type { City } from "./weather";
export const MAX_SAVED_PLACES = 5;
export function addSavedPlace(places: City[], city: City): City[] {
  if (
    places.length >= MAX_SAVED_PLACES ||
    places.some(
      (place) =>
        place.latitude === city.latitude && place.longitude === city.longitude,
    )
  )
    return places;
  return [...places, city];
}
