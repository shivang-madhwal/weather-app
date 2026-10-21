# Architecture and decisions

## Stack

Next.js App Router 16, React 19, TypeScript; exact installed versions are captured by package-lock.json. Node 24. Lucide SVG icons. Plain CSS with shared variables and responsive media queries: chosen instead of the initially proposed Tailwind because this small custom landscape/dashboard needs no utility framework. No database, authentication, analytics, or map service.

## Source map

- `app/page.tsx`: client dashboard, fetch lifecycle, debounced search, saved cities, preferences, local clock and geolocation.
- `app/globals.css`: layouts, CSS landscape, six theme states, reduced motion.
- `app/api/weather/route.ts`: validates coordinates, rounds to two decimals for cache reuse, requests current/hourly/daily data with 12-second timeout; upstream caching 600 seconds.
- `app/api/search/route.ts`: validates query length, searches up to six cities; one-day upstream cache and ten-second timeout.
- `lib/weather.ts`: domain types, default cities, WMO descriptions, unit conversion, IANA time formatting, theme derivation.
- `lib/weather.test.ts`: Node tests using tsx, covering conversion, conditions, timezone/DST, day/night/twilight.
- `.github/workflows/`: verification and opt-in Vercel deployment.

## Time handling

Request Unix timestamps and `timezone=auto` from Open-Meteo. Format each timestamp using the returned IANA timezone and Intl rather than parsing provider local wall-clock strings. Sunrise/sunset determine night, with twilight within 45 minutes of either; polar conditions fall back to local clock. Forecast day labels and hourly labels use the selected city's timezone. The UI clock updates every 30 seconds; forecast refresh runs every ten minutes.

## State and errors

Local storage key `weatherwise` stores city, saved list and unit. Reads/writes tolerate unavailable storage. Search and weather requests cancel on changed input/city to avoid stale responses. Fetch errors render retry/search messages; initial forecast has a loading state. Geolocation errors offer city search. Current location is labeled generically because reverse geocoding is not included.

## Deliberate limitations / follow-ups

- No shared distributed request limiter yet. Add provider quota protection before significant public traffic.
- The dashboard clears the previous forecast on refresh instead of preserving stale data; improve refresh UX later.
- Some API response fields are trusted after a successful upstream response; add runtime schema validation if providers change.
- Current-location city naming needs reverse geocoding.
- WMO icons for future hours approximate night using 06:00–18:00 local time; main landscape uses actual sunrise/sunset.
- The main theme changes the hero scene; surrounding UI stays light for readability.
- Saved places show names only; multi-city weather snapshots are a future enhancement.
- No offline PWA, push alerts or accounts in this release.
