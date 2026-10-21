export type City = {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
  timezone?: string;
};
export type Weather = {
  timezone: string;
  current: {
    time: number;
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    weather_code: number;
    wind_speed_10m: number;
    is_day: number;
  };
  hourly: {
    time: number[];
    temperature_2m: number[];
    precipitation_probability: number[];
    weather_code: number[];
    visibility: number[];
  };
  daily: {
    time: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    weather_code: number[];
    sunrise: number[];
    sunset: number[];
    uv_index_max: number[];
    precipitation_probability_max: number[];
  };
};
export const presets: City[] = [
  { name: "Bengaluru", country: "India", latitude: 12.97, longitude: 77.59 },
  {
    name: "London",
    country: "United Kingdom",
    latitude: 51.51,
    longitude: -0.13,
  },
  {
    name: "New York",
    country: "United States",
    latitude: 40.71,
    longitude: -74.01,
  },
  { name: "Tokyo", country: "Japan", latitude: 35.68, longitude: 139.69 },
];
export function condition(code: number) {
  if (code === 0) return "Clear sky";
  if (code <= 2) return "Partly cloudy";
  if (code === 3) return "Overcast";
  if (code <= 48) return "Foggy";
  if (code <= 67) return "Rainy";
  if (code <= 77) return "Snowy";
  if (code <= 82) return "Rain showers";
  if (code <= 86) return "Snow showers";
  return "Thunderstorms";
}
export function temperature(c: number, unit: string) {
  return Math.round(unit === "F" ? (c * 9) / 5 + 32 : c);
}
export function theme(w: Weather, now: number) {
  const d = w.daily;
  if (
    [d.sunrise[0], d.sunset[0]].some(
      (t) => Math.abs(now - t * 1000) < 45 * 60000,
    )
  )
    return "twilight";
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: w.timezone,
      hour: "2-digit",
      hourCycle: "h23",
    }).format(now),
  );
  const night =
    d.sunrise[0] && d.sunset[0]
      ? now < d.sunrise[0] * 1000 || now > d.sunset[0] * 1000
      : hour < 6 || hour >= 18;
  if (night) return "night";
  const c = w.current.weather_code;
  return (c >= 71 && c <= 77) || c === 85 || c === 86
    ? "snow"
    : c >= 51
      ? "rain"
      : c >= 3
        ? "cloudy"
        : "day";
}
export function localTime(
  epoch: number,
  zone: string,
  options: Intl.DateTimeFormatOptions = { hour: "2-digit", minute: "2-digit" },
) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: zone,
    ...options,
  }).format(epoch * 1000);
}

export type SkyPhase = "dawn" | "day" | "dusk" | "night";
export type SkyWeather = "clear" | "cloudy" | "fog" | "rain" | "snow" | "storm";
/** Keep precipitation independent from solar phase: rainy nights must still rain. */
export function atmosphere(
  w: Weather,
  now: number,
): { phase: SkyPhase; weather: SkyWeather; label: string } {
  const index = Math.max(
    0,
    w.daily.time?.findIndex(
      (t) =>
        localTime(t, w.timezone, {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        }) ===
        localTime(now / 1000, w.timezone, {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        }),
    ) ?? 0,
  );
  const sunrise = w.daily.sunrise[index],
    sunset = w.daily.sunset[index];
  const validSun =
    Number.isFinite(sunrise) &&
    Number.isFinite(sunset) &&
    sunrise > 0 &&
    sunset > sunrise;
  let phase: SkyPhase;
  if (validSun && Math.abs(now - sunrise * 1000) < 45 * 60000) phase = "dawn";
  else if (validSun && Math.abs(now - sunset * 1000) < 45 * 60000)
    phase = "dusk";
  else if (validSun)
    phase = now < sunrise * 1000 || now > sunset * 1000 ? "night" : "day";
  else phase = w.current.is_day ? "day" : "night";
  const c = w.current.weather_code;
  const weather: SkyWeather =
    c >= 95
      ? "storm"
      : (c >= 71 && c <= 77) || c === 85 || c === 86
        ? "snow"
        : c >= 51
          ? "rain"
          : c === 45 || c === 48
            ? "fog"
            : c > 0
              ? "cloudy"
              : "clear";
  const phaseLabel = {
    dawn: "First light",
    day: "Under an open sky",
    dusk: "The golden hour",
    night: "After the world slows down",
  }[phase];
  return { phase, weather, label: phaseLabel };
}
