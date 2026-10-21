import { test } from "node:test";
import assert from "node:assert/strict";
import { addSavedPlace, MAX_SAVED_PLACES } from "./saved-places";
import { presets } from "./weather";
test("saved places stop at five and never replace existing places", () => {
  const fifth = {
    name: "Paris",
    country: "France",
    latitude: 48.86,
    longitude: 2.35,
  };
  const full = addSavedPlace(presets, fifth);
  assert.equal(full.length, MAX_SAVED_PLACES);
  assert.equal(
    addSavedPlace(full, { ...fifth, name: "Sydney", latitude: -33.87 }),
    full,
  );
  assert.equal(addSavedPlace(presets, presets[0]), presets);
  assert.equal(
    addSavedPlace(full.slice(1), { ...fifth, name: "Sydney", latitude: -33.87 })
      .length,
    5,
  );
});
