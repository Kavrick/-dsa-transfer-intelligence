
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug");

  // Only allow safe logo filename characters.
  if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
    return Response.json(
      { error: "Invalid logo slug" },
      { status: 400 }
    );
  }

  const logoUrl = `https://ncaa-api.henrygd.me/logo/${slug}.svg`;

  try {
    const upstream = await fetch(logoUrl, {
      headers: {
        Accept: "image/svg+xml",
      },
      cache: "no-store",
    });

    if (!upstream.ok) {
      return Response.json(
        {
          error: "Logo provider rejected the request",
          providerStatus: upstream.status,
        },
        { status: 502 }
      );
    }

    const contentType =
      upstream.headers.get("content-type") || "";

    if (!contentType.includes("svg") &&
        !contentType.includes("xml")) {
      return Response.json(
        { error: "Provider did not return an SVG image" },
        { status: 502 }
      );
    }

    const svg = await upstream.text();

    if (!svg.includes("<svg")) {
      return Response.json(
        { error: "Invalid SVG response" },
        { status: 502 }
      );
    }

    return new Response(svg, {
      status: 200,
      headers: {
        "Content-Type": "image/svg+xml",
        "Cache-Control": "public, max-age=86400",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'",
      },
    });
  } catch (error) {
    return Response.json(
      { error: "Unable to retrieve logo" },
      { status: 502 }
    );
  }
}
