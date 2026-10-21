import { test } from "node:test";
import assert from "node:assert/strict";
import { cityFromCoordinates, coordinateFallback } from "./location";
test("reverse geocoding uses city name and retains actual GPS coordinates", () => {
  assert.deepEqual(
    cityFromCoordinates(
      { city: "Bengaluru", locality: "Indiranagar", countryName: "India" },
      12.9716,
      77.5946,
    ),
    {
      name: "Bengaluru",
      country: "India",
      latitude: 12.9716,
      longitude: 77.5946,
    },
  );
});
test("reverse geocoding falls back to locality or region for rural coordinates", () => {
  assert.equal(
    cityFromCoordinates(
      { city: "", locality: "Village", countryName: "India" },
      1,
      2,
    ).name,
    "Village",
  );
  assert.equal(
    cityFromCoordinates({ principalSubdivision: "Karnataka" }, 1, 2).name,
    "Karnataka",
  );
  assert.throws(() => cityFromCoordinates({ error: "Unavailable" }, 1, 2));
  assert.throws(() => cityFromCoordinates(null, 1, 2));
});
test("offline fallback displays coordinates rather than inventing a place name", () => {
  assert.equal(coordinateFallback(-33.87, 151.21).name, "33.87° S, 151.21° E");
});
