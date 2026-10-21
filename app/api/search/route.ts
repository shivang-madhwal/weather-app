import { NextRequest, NextResponse } from "next/server";
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim() || "";
  if (q.length < 2 || q.length > 100)
    return NextResponse.json(
      { error: "Enter a city name between 2 and 100 characters." },
      { status: 400 },
    );
  try {
    const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
    url.search = new URLSearchParams({
      name: q,
      count: "6",
      language: "en",
      format: "json",
    }).toString();
    const res = await fetch(url, {
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) throw Error();
    const data = await res.json();
    return NextResponse.json({
      results: (data.results || []).map(
        (c: {
          name: string;
          country: string;
          admin1: string;
          latitude: number;
          longitude: number;
          timezone: string;
        }) => ({
          name: c.name,
          country: c.country,
          region: c.admin1,
          latitude: c.latitude,
          longitude: c.longitude,
          timezone: c.timezone,
        }),
      ),
    });
  } catch {
    return NextResponse.json(
      { error: "City search is unavailable. Please try again." },
      { status: 502 },
    );
  }
}
