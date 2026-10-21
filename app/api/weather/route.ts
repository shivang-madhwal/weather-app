import { NextRequest, NextResponse } from "next/server";
export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  const lat = Number(p.get("lat")),
    lon = Number(p.get("lon"));
  if (
    !p.has("lat") ||
    !p.has("lon") ||
    !Number.isFinite(lat) ||
    !Number.isFinite(lon) ||
    Math.abs(lat) > 90 ||
    Math.abs(lon) > 180
  )
    return NextResponse.json(
      { error: "Invalid coordinates." },
      { status: 400 },
    );
  try {
    const url = new URL("https://api.open-meteo.com/v1/forecast");
    url.search = new URLSearchParams({
      latitude: lat.toFixed(2),
      longitude: lon.toFixed(2),
      timezone: "auto",
      timeformat: "unixtime",
      forecast_days: "7",
      current:
        "temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day",
      hourly:
        "temperature_2m,precipitation_probability,weather_code,visibility",
      daily:
        "temperature_2m_max,temperature_2m_min,weather_code,sunrise,sunset,uv_index_max,precipitation_probability_max",
    }).toString();
    const res = await fetch(url, {
      next: { revalidate: 600 },
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) throw Error();
    return NextResponse.json(await res.json(), {
      headers: {
        "Cache-Control": "public, s-maxage=600, stale-while-revalidate=120",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "The forecast is taking a break. Please try again." },
      { status: 502 },
    );
  }
}
