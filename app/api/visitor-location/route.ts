
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export function GET(request: NextRequest) {
  const headers = request.headers;

  const rawCity = headers.get("x-vercel-ip-city");
  const rawCountry = headers.get("x-vercel-ip-country");
  const rawLatitude = headers.get("x-vercel-ip-latitude");
  const rawLongitude = headers.get("x-vercel-ip-longitude");
  const rawTimezone = headers.get("x-vercel-ip-timezone");

  let city: string | null = null;

  if (rawCity) {
    try {
      city = decodeURIComponent(rawCity);
    } catch {
      city = rawCity;
    }
  }

  const latitude =
    rawLatitude !== null ? Number(rawLatitude) : null;

  const longitude =
    rawLongitude !== null ? Number(rawLongitude) : null;

  const validCoordinates =
    latitude !== null &&
    longitude !== null &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180;

  const validTimezone =
    rawTimezone &&
    Intl.supportedValuesOf("timeZone").includes(rawTimezone);

  return NextResponse.json(
    {
      city,
      country: rawCountry || null,
      latitude: validCoordinates ? latitude : null,
      longitude: validCoordinates ? longitude : null,
      timezone: validTimezone ? rawTimezone : null,
      source: validCoordinates ? "ip" : "unavailable",
    },
    {
      headers: {
        "Cache-Control": "private, no-store",
      },
    }
  );
}
