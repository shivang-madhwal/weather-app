"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Sun,
  Moon,
  CloudSun,
  Cloud,
  CloudRain,
  CloudSnow,
  CloudLightning,
  MapPin,
  Search,
  LocateFixed,
  ArrowUpRight,
  Wind,
  Droplets,
  Eye,
  Sunrise,
  Sunset,
  Plus,
  X,
  RefreshCw,
  Check,
} from "lucide-react";
import {
  City,
  Weather,
  presets,
  condition,
  temperature,
  atmosphere,
  localTime,
} from "@/lib/weather";
import { MAX_SAVED_PLACES, addSavedPlace } from "@/lib/saved-places";
import { resolveLocation, coordinateFallback } from "@/lib/location";
import { Atmosphere } from "./components/atmosphere";
import { useWeatherTransition } from "./hooks/use-weather-transition";

function WeatherIcon({
  code,
  night = false,
  size = 24,
}: {
  code: number;
  night?: boolean;
  size?: number;
}) {
  const Icon =
    code === 0
      ? night
        ? Moon
        : Sun
      : code <= 2
        ? CloudSun
        : code <= 48
          ? Cloud
          : code <= 67
            ? CloudRain
            : code <= 77
              ? CloudSnow
              : code <= 82
                ? CloudRain
                : code <= 86
                  ? CloudSnow
                  : CloudLightning;
  return <Icon size={size} strokeWidth={1.5} aria-hidden="true" />;
}
export default function Home() {
  const root = useRef<HTMLElement>(null);
  const locationRequest = useRef<AbortController | null>(null);
  const automaticLocationAttempted = useRef(false);
  useEffect(() => () => locationRequest.current?.abort(), []);
  const [sky, setSky] = useState<ReturnType<typeof atmosphere>>({
    phase: "day",
    weather: "clear",
    label: "Your sky, in real time",
  });
  const [loadedCoordinates, setLoadedCoordinates] = useState("");
  const [city, setCity] = useState<City>(presets[0]),
    [weather, setWeather] = useState<Weather | null>(null),
    [unit, setUnit] = useState("C"),
    [saved, setSaved] = useState<City[]>(presets),
    [ready, setReady] = useState(false),
    [now, setNow] = useState<number>(0),
    [query, setQuery] = useState(""),
    [results, setResults] = useState<(City & { region?: string })[]>([]),
    [searching, setSearching] = useState(false),
    [searchError, setSearchError] = useState(""),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(true),
    [refresh, setRefresh] = useState(0),
    [locating, setLocating] = useState(false);
  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem("weatherwise") || "null");
      if (s) {
        if (
          Array.isArray(s.saved) &&
          s.saved.every(
            (c: City) =>
              typeof c.name === "string" &&
              Number.isFinite(c.latitude) &&
              Number.isFinite(c.longitude),
          )
        )
          setSaved(
            s.saved
              .slice(0, MAX_SAVED_PLACES)
              .map((c: City) =>
                c.name === "Current location"
                  ? coordinateFallback(c.latitude, c.longitude)
                  : c,
              ),
          );
        if (
          s.city &&
          Number.isFinite(s.city.latitude) &&
          Number.isFinite(s.city.longitude)
        )
          setCity(
            s.city.name === "Current location"
              ? coordinateFallback(s.city.latitude, s.city.longitude)
              : s.city,
          );
        if (s.unit === "F") setUnit("F");
      }
    } catch {}
    setReady(true);
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem(
          "weatherwise",
          JSON.stringify({ city, saved, unit }),
        );
      } catch {}
  }, [city, saved, unit, ready]);
  useEffect(() => {
    if (!ready) return;
    const controller = new AbortController();
    setLoading(true);
    setError("");
    setWeather(null);
    fetch(`/api/weather?lat=${city.latitude}&lon=${city.longitude}`, {
      signal: controller.signal,
    })
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw Error(d.error);
        return d;
      })
      .then((data: Weather) => {
        setWeather(data);
        setLoadedCoordinates(`${city.latitude}:${city.longitude}`);
      })
      .catch((e) => {
        if (e.name !== "AbortError")
          setError(e.message || "Could not load the weather.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [city, refresh, ready]);
  useEffect(() => {
    const t = setInterval(() => setRefresh((n) => n + 1), 600000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    const c = new AbortController();
    if (query.trim().length < 2) {
      setResults([]);
      setSearchError("");
      setSearching(false);
      return;
    }
    setSearching(true);
    const t = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(query.trim())}`, {
        signal: c.signal,
      })
        .then(async (r) => {
          const d = await r.json();
          if (!r.ok) throw Error(d.error);
          return d;
        })
        .then((d) => {
          setResults(d.results);
          setSearchError(
            d.results.length ? "" : "No cities found. Try another name.",
          );
        })
        .catch((e) => {
          if (e.name !== "AbortError") setSearchError(e.message);
        })
        .finally(() => {
          if (!c.signal.aborted) setSearching(false);
        });
    }, 300);
    return () => {
      clearTimeout(t);
      c.abort();
    };
  }, [query]);
  const select = useCallback((c: City) => {
    locationRequest.current?.abort();
    setLocating(false);
    setCity(c);
    setQuery("");
    setResults([]);
  }, []);
  const locate = useCallback(
    (automatic = false) => {
      if (!navigator.geolocation) {
        if (!automatic)
          setError(
            "Location is unavailable in this browser. Search for a city instead.",
          );
        return;
      }
      locationRequest.current?.abort();
      const controller = new AbortController();
      locationRequest.current = controller;
      setLocating(true);
      setError("");
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          if (controller.signal.aborted) return;
          const { latitude, longitude } = position.coords;
          let place: City;
          try {
            place = await resolveLocation(
              latitude,
              longitude,
              controller.signal,
            );
          } catch {
            if (controller.signal.aborted) return;
            place = coordinateFallback(latitude, longitude);
          }
          if (!controller.signal.aborted) {
            select(place);
            setSaved((previous) =>
              previous.map((c) =>
                c.latitude === latitude && c.longitude === longitude
                  ? place
                  : c,
              ),
            );
          }
        },
        () => {
          if (controller.signal.aborted) return;
          if (!automatic)
            setError(
              "Location access was unavailable. You can search for any city instead.",
            );
          setLocating(false);
        },
        { timeout: 10000, maximumAge: 300000 },
      );
    },
    [select],
  );
  useEffect(() => {
    if (!ready || automaticLocationAttempted.current) return;
    automaticLocationAttempted.current = true;
    locate(true);
  }, [ready, locate]);
  const w = weather,
    zone = w?.timezone || "Asia/Kolkata",
    activeTheme =
      sky.phase === "night"
        ? "night"
        : sky.phase === "dawn" || sky.phase === "dusk"
          ? "twilight"
          : sky.weather === "rain" || sky.weather === "storm"
            ? "rain"
            : "day",
    temp = (n: number) => temperature(n, unit),
    isSaved = saved.some(
      (c) => c.latitude === city.latitude && c.longitude === city.longitude,
    ),
    nextHours = w
      ? w.hourly.time
          .map((t, i) => ({ t, i }))
          .filter(({ t }) => t >= now / 1000 - 1800)
          .slice(0, 12)
      : [];
  useEffect(() => {
    if (weather) {
      const next = atmosphere(weather, now);
      setSky((previous) =>
        previous.phase === next.phase && previous.weather === next.weather
          ? previous
          : next,
      );
    }
  }, [weather, now]);
  useWeatherTransition(
    root,
    `${sky.phase}:${sky.weather}`,
    weather
      ? `${loadedCoordinates}:${weather.current.weather_code}:${sky.phase}`
      : "",
  );
  return (
    <main
      ref={root}
      data-theme={activeTheme}
      data-phase={sky.phase}
      data-weather={sky.weather}
    >
      <Atmosphere phase={sky.phase} weather={sky.weather} />
      <aside className="sidebar" aria-label="Places toolbar">
        <a className="brand" href="/" aria-label="Weatherwise home">
          <span className="brand-mark">
            <Sun size={25} />
          </span>
          weatherwise<span className="brand-dot">.</span>
        </a>
        <div className="sidebar-label">
          SAVED PLACES{" "}
          <span>
            {saved.length}/{MAX_SAVED_PLACES}
          </span>
        </div>
        <nav aria-label="Saved locations">
          {saved.map((c) => (
            <div
              className={`place ${c.latitude === city.latitude && c.longitude === city.longitude ? "active" : ""}`}
              key={`${c.latitude},${c.longitude}`}
            >
              <button
                onClick={() => select(c)}
                aria-pressed={
                  c.latitude === city.latitude && c.longitude === city.longitude
                }
              >
                <MapPin size={17} />
                <span>
                  <strong>{c.name}</strong>
                  <small>{c.country}</small>
                </span>
              </button>
              <button
                className="remove"
                aria-label={`Remove ${c.name}`}
                onClick={() => setSaved((s) => s.filter((x) => x !== c))}
              >
                <X size={13} />
              </button>
            </div>
          ))}
        </nav>
        <button
          className="add-place"
          onClick={() => document.getElementById("city-search")?.focus()}
        >
          <Plus size={17} /> Find a place
        </button>
      </aside>
      <div className="workspace">
        <header>
          <div className="search-wrap">
            <Search size={18} />
            <input
              id="city-search"
              aria-label="Search for a city"
              placeholder="Find your place in the world"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setQuery("");
              }}
              autoComplete="off"
            />
            {query && (
              <button aria-label="Clear search" onClick={() => setQuery("")}>
                <X size={16} />
              </button>
            )}
            {query.trim().length >= 2 && (
              <div className="search-results" aria-live="polite">
                {searching ? (
                  <p>Searching the world…</p>
                ) : searchError ? (
                  <p>{searchError}</p>
                ) : (
                  results.map((c) => (
                    <button
                      key={`${c.latitude},${c.longitude}`}
                      onClick={() => select(c)}
                    >
                      <MapPin size={17} />
                      <span>
                        {c.name}
                        <small>
                          {[c.region, c.country].filter(Boolean).join(", ")}
                        </small>
                      </span>
                      <ArrowUpRight size={16} />
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
          <div className="header-actions">
            <button
              className="location-button"
              aria-label={
                locating ? "Finding your location" : "Use my location"
              }
              onClick={() => locate()}
              disabled={locating}
            >
              <LocateFixed size={17} />
              <span>{locating ? "Locating…" : "Use my location"}</span>
            </button>
            <div className="unit-switch" aria-label="Temperature unit">
              {["C", "F"].map((u) => (
                <button
                  key={u}
                  onClick={() => setUnit(u)}
                  aria-pressed={unit === u}
                  className={unit === u ? "selected" : ""}
                >
                  °{u}
                </button>
              ))}
            </div>
          </div>
        </header>
        <section className="dashboard">
          <div className="heading">
            <div>
              <div className="eyebrow">YOUR WORLD. YOUR WEATHER.</div>
              <h1>
                Your local forecast<span>.</span>
              </h1>
              <p>Weather, in your local time.</p>
            </div>
            <div className="today">
              {now
                ? new Intl.DateTimeFormat("en-US", {
                    timeZone: zone,
                    weekday: "long",
                    month: "short",
                    day: "numeric",
                  }).format(now)
                : "Your local forecast"}
              <small>
                {now ? localTime(now / 1000, zone) : "—"} ·{" "}
                {zone.replaceAll("_", " ")}
              </small>
            </div>
          </div>
          {error && (
            <div className="error" role="alert">
              {error}
              <button onClick={() => setRefresh((n) => n + 1)}>
                Try again
              </button>
            </div>
          )}
          {loading && !w ? (
            <div className="loading" role="status">
              <Sun className="spin" size={42} />
              <h2>Looking up at your sky…</h2>
              <p>Finding the latest forecast for {city.name}.</p>
            </div>
          ) : w ? (
            <>
              <section className="hero" aria-label="Current weather">
                <div className="hero-landscape" aria-hidden="true">
                  <div className="orb" />
                  <div className="hill hill-back" />
                  <div className="hill hill-mid" />
                  <div className="hill hill-front" />
                </div>
                <div className="hero-content">
                  <div className="sky-moment">
                    {sky.label}
                    <span>LOCAL ATMOSPHERE</span>
                  </div>
                  <div className="hero-top">
                    <span className="location-tag">
                      <MapPin size={15} />
                      {city.country}
                    </span>
                    <span className="live-badge">
                      <span />
                      LIVE WEATHER
                    </span>
                  </div>
                  <h2>{city.name}</h2>
                  <div className="hero-temp">
                    {temp(w.current.temperature_2m)}
                    <span>°{unit}</span>
                  </div>
                  <div className="condition">
                    <WeatherIcon
                      code={w.current.weather_code}
                      night={activeTheme === "night"}
                    />
                    {condition(w.current.weather_code)}
                  </div>
                  <p className="feels">
                    Feels like {temp(w.current.apparent_temperature)}° · High{" "}
                    {temp(w.daily.temperature_2m_max[0])}° · Low{" "}
                    {temp(w.daily.temperature_2m_min[0])}°
                  </p>
                  <div className="hero-footer">
                    {!isSaved && saved.length >= MAX_SAVED_PLACES && (
                      <p className="save-limit" role="status">
                        Remove a saved place to add another.
                      </p>
                    )}
                    <span>
                      {activeTheme === "night"
                        ? "A quieter sky. A moment to unwind."
                        : activeTheme === "rain"
                          ? "A good day to carry a little cover."
                          : "A fresh perspective, whatever the weather."}
                    </span>
                    <button
                      onClick={() => {
                        if (!isSaved) setSaved((s) => addSavedPlace(s, city));
                      }}
                      disabled={isSaved || saved.length >= MAX_SAVED_PLACES}
                    >
                      {isSaved ? <Check size={16} /> : <Plus size={16} />}{" "}
                      {isSaved
                        ? "Saved place"
                        : saved.length >= MAX_SAVED_PLACES
                          ? "5-place limit reached"
                          : "Save place"}
                    </button>
                  </div>
                </div>
                <div className="scene-caption">
                  {activeTheme === "night"
                    ? "UNDER THE NIGHT SKY"
                    : activeTheme === "twilight"
                      ? "THE GOLDEN HOUR"
                      : "SOMEWHERE UNDER THE SAME SKY"}
                  <span>
                    {city.latitude.toFixed(2)}° {city.latitude >= 0 ? "N" : "S"}{" "}
                    &nbsp; {Math.abs(city.longitude).toFixed(2)}°{" "}
                    {city.longitude >= 0 ? "E" : "W"}
                  </span>
                </div>
              </section>
              <section className="card hourly">
                <div className="section-title">
                  <h2>The next 12 hours</h2>
                  <span>One hour at a time</span>
                </div>
                <div className="hourly-scroll">
                  {nextHours.map(({ t, i }, n) => (
                    <div
                      className={`hour ${n === 0 ? "current-hour" : ""}`}
                      key={t}
                    >
                      <span>
                        {n === 0
                          ? "Now"
                          : localTime(t, zone, { hour: "numeric" })}
                      </span>
                      <WeatherIcon
                        code={w.hourly.weather_code[i]}
                        night={
                          Number(
                            new Intl.DateTimeFormat("en-GB", {
                              timeZone: zone,
                              hour: "numeric",
                              hourCycle: "h23",
                            }).format(t * 1000),
                          ) < 6 ||
                          Number(
                            new Intl.DateTimeFormat("en-GB", {
                              timeZone: zone,
                              hour: "numeric",
                              hourCycle: "h23",
                            }).format(t * 1000),
                          ) >= 18
                        }
                      />
                      <strong>{temp(w.hourly.temperature_2m[i])}°</strong>
                      <small>
                        <Droplets size={10} />
                        {w.hourly.precipitation_probability[i]}%
                      </small>
                    </div>
                  ))}
                </div>
              </section>
              <div className="lower-grid">
                <section className="card forecast">
                  <div className="section-title">
                    <h2>Ahead this week</h2>
                    <span>7-day forecast</span>
                  </div>
                  {w.daily.time.map((t, i) => (
                    <div className="forecast-row" key={t}>
                      <strong>
                        {i === 0
                          ? "Today"
                          : localTime(t, zone, { weekday: "short" })}
                      </strong>
                      <WeatherIcon code={w.daily.weather_code[i]} />
                      <span className="forecast-condition">
                        {condition(w.daily.weather_code[i])}
                      </span>
                      <small>
                        <Droplets size={11} />
                        {w.daily.precipitation_probability_max[i]}%
                      </small>
                      <span className="low">
                        {temp(w.daily.temperature_2m_min[i])}°
                      </span>
                      <div className="temp-track">
                        <div
                          style={{
                            marginLeft: `${Math.max(0, (w.daily.temperature_2m_min[i] - Math.min(...w.daily.temperature_2m_min)) * 3)}%`,
                            width: "60%",
                          }}
                        />
                      </div>
                      <b>{temp(w.daily.temperature_2m_max[i])}°</b>
                    </div>
                  ))}
                </section>
                <section className="details">
                  <div className="section-title">
                    <h2>The little details</h2>
                    <span>Right here, right now</span>
                  </div>
                  <div className="detail-grid">
                    <article className="card metric">
                      <span>
                        <Wind size={17} /> Wind
                      </span>
                      <strong>
                        {Math.round(w.current.wind_speed_10m)}
                        <small>km/h</small>
                      </strong>
                      <p>
                        {w.current.wind_speed_10m < 12
                          ? "A gentle breeze"
                          : "Feel the air moving"}
                      </p>
                    </article>
                    <article className="card metric">
                      <span>
                        <Droplets size={17} /> Humidity
                      </span>
                      <strong>
                        {w.current.relative_humidity_2m}
                        <small>%</small>
                      </strong>
                      <div className="humidity-track">
                        <i
                          style={{
                            width: `${w.current.relative_humidity_2m}%`,
                          }}
                        />
                      </div>
                    </article>
                    <article className="card metric">
                      <span>
                        <Sun size={17} /> UV index
                      </span>
                      <strong>
                        {w.daily.uv_index_max[0].toFixed(1)}
                        <small>
                          {w.daily.uv_index_max[0] < 3
                            ? "Low"
                            : w.daily.uv_index_max[0] < 6
                              ? "Moderate"
                              : "High"}
                        </small>
                      </strong>
                      <p>Today’s peak · protect your skin</p>
                    </article>
                    <article className="card metric">
                      <span>
                        <Eye size={17} /> Visibility
                      </span>
                      <strong>
                        {(
                          (w.hourly.visibility[nextHours[0]?.i || 0] || 0) /
                          1000
                        ).toFixed(1)}
                        <small>km</small>
                      </strong>
                      <p>How far your world stretches</p>
                    </article>
                  </div>
                  <article className="card sun-card">
                    <div>
                      <Sunrise size={22} />
                      <span>
                        Sunrise
                        <strong>{localTime(w.daily.sunrise[0], zone)}</strong>
                      </span>
                    </div>
                    <div className="sun-arc">
                      <Sun size={21} />
                    </div>
                    <div>
                      <Sunset size={22} />
                      <span>
                        Sunset
                        <strong>{localTime(w.daily.sunset[0], zone)}</strong>
                      </span>
                    </div>
                  </article>
                </section>
              </div>
              <footer>
                <span>
                  <span className="footer-dot" /> Updated{" "}
                  {localTime(w.current.time, zone)} · Weather data by{" "}
                  <a
                    href="https://open-meteo.com/"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open-Meteo
                  </a>
                </span>
                <button
                  onClick={() => setRefresh((n) => n + 1)}
                  disabled={loading}
                >
                  <RefreshCw size={13} />
                  Refresh forecast
                </button>
                <span>
                  Made for the everyday explorer <ArrowUpRight size={13} />
                </span>
              </footer>
            </>
          ) : null}
        </section>
      </div>
    </main>
  );
}
