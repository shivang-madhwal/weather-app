# Weatherwise

A responsive weather dashboard with a landscape that follows the selected city's weather and local time. No account required.

## Start locally

Requires Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. No weather API key is required for Open-Meteo's eligible non-commercial tier. Review provider terms before commercial use.

```sh
npm test
npm run typecheck
npm run build
```

## Features

- City search, browser geolocation, saved locations, Celsius/Fahrenheit preferences.
- Current conditions, 12-hour outlook, seven-day forecast, humidity, visibility, wind, UV, sunrise/sunset.
- IANA timezone formatting, daylight saving support, local clock, weather and day/night themes.
- Responsive layouts, keyboard focus styles, reduced-motion support, loading and retry states.
- Validated API routes with upstream timeouts and caching; ten-minute browser refresh.

Preferences and coordinates remain in this browser's local storage. Coordinates are sent to the app server and Open-Meteo to request weather. The app attempts browser geolocation once when opened, subject to browser permission; “Use my location” retries manually. Successful GPS detection sends coordinates directly to BigDataCloud to resolve a city/locality name. Denied or unavailable automatic detection keeps the saved/default forecast. There is no account or database.

## Documentation

Start with [project status](docs/STATUS.md), then [architecture](docs/ARCHITECTURE.md) and [deployment](docs/DEPLOYMENT.md). Update the status document whenever work changes.

## Services

Weather and city search: [Open-Meteo](https://open-meteo.com/). Location names: [BigDataCloud](https://www.bigdatacloud.com/). Fonts: Google Fonts with local system fallbacks. Hosting target: Vercel. Source: https://github.com/shivang-madhwal/weather-app.
