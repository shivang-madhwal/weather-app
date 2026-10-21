import { test } from "node:test";
import assert from "node:assert/strict";
import { condition, temperature, localTime, theme, Weather } from "./weather";
test("temperature conversion handles freezing and negative values", () => {
  assert.equal(temperature(0, "F"), 32);
  assert.equal(temperature(-40, "F"), -40);
  assert.equal(temperature(23.6, "C"), 24);
});
test("weather codes distinguish rain, snow and thunderstorms", () => {
  assert.equal(condition(61), "Rainy");
  assert.equal(condition(85), "Snow showers");
  assert.equal(condition(95), "Thunderstorms");
});
test("city local time uses IANA timezone including daylight saving", () => {
  const winter = Date.parse("2026-01-01T12:00:00Z") / 1000;
  const summer = Date.parse("2026-07-01T12:00:00Z") / 1000;
  assert.equal(localTime(winter, "America/New_York"), "07:00 AM");
  assert.equal(localTime(summer, "America/New_York"), "08:00 AM");
  assert.equal(localTime(winter, "Asia/Kolkata"), "05:30 PM");
});
test("theme uses selected location sunrise and sunset", () => {
  const sunrise = Date.parse("2026-07-01T06:00:00Z") / 1000,
    sunset = sunrise + 12 * 3600;
  const w = {
    timezone: "UTC",
    daily: { sunrise: [sunrise], sunset: [sunset] },
    current: { weather_code: 0 },
  } as Weather;
  assert.equal(theme(w, sunrise * 1000), "twilight");
  assert.equal(theme(w, (sunrise + 7200) * 1000), "day");
  assert.equal(theme(w, (sunset + 7200) * 1000), "night");
  w.current.weather_code = 61;
  assert.equal(theme(w, (sunrise + 7200) * 1000), "rain");
});
