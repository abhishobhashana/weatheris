import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim();

  if (!query || query.length < 3) {
    return NextResponse.json(
      { error: "A search query of at least 3 characters is required." },
      { status: 400 },
    );
  }

  const url = new URL("https://photon.komoot.io/api/");
  url.searchParams.set("q", query.slice(0, 120));
  url.searchParams.set("limit", "12");
  url.searchParams.set("lang", "en");

  try {
    const response = await fetch(url, {
      headers: {
        Accept: "application/json",
        "User-Agent": "Weatheris/1.0 (city autocomplete)",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "Photon search is temporarily unavailable." },
        { status: response.status >= 500 ? 502 : response.status },
      );
    }

    return NextResponse.json(await response.json(), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json(
      { error: "Photon search is temporarily unavailable." },
      { status: 502 },
    );
  }
}