# Architecture and decisions

## Stack

Next.js App Router 16, React 19, TypeScript; exact installed versions are captured by package-lock.json. Node 24. Lucide SVG icons. Plain CSS with shared variables and responsive media queries: chosen instead of the initially proposed Tailwind because this small custom landscape/dashboard needs no utility framework. No database, authentication, analytics, or map service.

## Source map

- `app/page.tsx`: client dashboard, fetch lifecycle, debounced search, saved cities, preferences, local clock and geolocation.
- `app/globals.css`: baseline responsive dashboard layouts.
- `app/places-toolbar.css`: full-width top places toolbar; name and remove action occupy separate grid cells. Responsive horizontal scrolling stays inside the toolbar.
- `lib/saved-places.ts`: five-place cap and coordinate duplicate prevention. Stored lists hydrate to at most five places.
- `app/compact.css`: final compact spacing and responsive two-column current-weather summary.
- `app/atmosphere.css`: complete page palettes, glass surfaces, weather effects and reduced-motion rules.
- `app/hooks/use-weather-transition.ts`: cancellable Web Animations sky roll and staggered forecast entrances; skips and cancels animations for reduced motion.
- `app/components/atmosphere.tsx`: decorative full-viewport CSS/SVG scene, deterministic stars, clouds, hills, rain and snow.
- `app/api/weather/route.ts`: validates coordinates, rounds to two decimals for cache reuse, requests current/hourly/daily data with 12-second timeout; upstream caching 600 seconds.
- `app/api/search/route.ts`: validates query length, searches up to six cities; one-day upstream cache and ten-second timeout.
- `lib/weather.ts`: domain types, default cities, WMO descriptions, unit conversion, IANA time formatting, theme derivation.
- `lib/weather.test.ts`: Node tests using tsx, covering conversion, conditions, timezone/DST, day/night/twilight.
- `.github/workflows/`: verification and opt-in Vercel deployment.

## Time handling

Request Unix timestamps and `timezone=auto` from Open-Meteo. Format each timestamp using the returned IANA timezone and Intl rather than parsing provider local wall-clock strings. Sunrise/sunset determine night, with dawn/dusk within 45 minutes of either; full-page polar conditions fall back to the provider’s is_day flag. The older theme helper retains its local-clock fallback for compatibility. Forecast day labels and hourly labels use the selected city's timezone. The UI clock updates every 30 seconds; forecast refresh runs every ten minutes.

## State and errors

Local storage key `weatherwise` stores city, saved list and unit. Reads/writes tolerate unavailable storage. Search and weather requests cancel on changed input/city to avoid stale responses. Fetch errors render retry/search messages; initial forecast has a loading state. Geolocation errors offer city search. Once after stored preferences hydrate, or after a manual location-button click, browser geolocation resolves a city/locality via BigDataCloud’s browser-only endpoint (eight-second timeout). Original GPS coordinates remain the weather coordinates. Failed lookups show coordinate text. Selecting another city cancels pending lookups. Stored generic labels migrate locally to coordinate text without calling the provider.

## Deliberate limitations / follow-ups

- No shared distributed request limiter yet. Add provider quota protection before significant public traffic.
- The dashboard clears the previous forecast on refresh instead of preserving stale data; improve refresh UX later.
- Some API response fields are trusted after a successful upstream response; add runtime schema validation if providers change.
- `lib/location.ts` maps city/locality/region fallbacks and preserves original coordinates. BigDataCloud receives coordinates only after successful browser geolocation (automatic on startup or manual retry), subject to browser permission; provider calls never originate server-side.
- WMO icons for future hours approximate night using 06:00–18:00 local time; main landscape uses actual sunrise/sunset.
- Full-page atmosphere independently combines solar phase (dawn/day/dusk/night) and weather (clear/cloudy/fog/rain/snow/storm). All surfaces inherit the selected palette. No remote background assets or random render-time values are used. Decorative effects ignore pointer input and assistive technologies. Reduced motion disables all atmospheric animation.
- Saved places show names only; multi-city weather snapshots are a future enhancement.
- No offline PWA, push alerts or accounts in this release.

## Weather transitions

The previous sky palette remains visible while the next forecast loads. Successful location/weather/solar-phase changes roll the scene into place over 2600ms with a gradual ease-in/out; forecast sections enter over 1400ms with an initial 200ms delay and 160ms stagger. Motion distance and rotation are deliberately restrained. Unchanged clock ticks do not restart transitions. Interrupted animations are canceled on cleanup, and changes to the reduced-motion media preference cancel active animations immediately. Location identity is associated with the loaded response to avoid animating old weather as the new city.

## Saved-place navigation

The former sidebar is a top toolbar. The bottom slogan is removed. Each place uses separate grid cells for its label and remove control, avoiding overlap. There is no active dot; selected state uses aria-pressed and the tile border/highlight. The unboxed cross appears on tile hover or keyboard focus and stays visible on touch devices. Active state also uses aria-pressed and a border/accent. A five-place limit is enforced in state updates and during hydration. At capacity, unsaved locations show a disabled save button with a message to remove a place; search still works.

## Startup location

After preference hydration, one guarded startup effect calls the stable location callback. Browser permission controls GPS access. Automatic denial/unavailability is silent and preserves the hydrated saved/default city. Manual retry still shows an actionable error. Any subsequent city selection aborts pending geolocation callbacks/reverse lookups so startup detection cannot override an intentional selection. No location is saved automatically.
