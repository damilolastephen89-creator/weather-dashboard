const ALLOWED_LAYERS = new Set([
  "clouds_new",
  "precipitation_new",
  "temp_new"
]);

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  const { layer, z, x, y } = req.query;

  const apiKey = process.env.OPENWEATHER_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error: "Weather API key not configured"
    });
  }

  const zoom = Number(z);
  const tileX = Number(x);
  const tileY = Number(y);

  const maxTile = 2 ** zoom;

  if (
    !ALLOWED_LAYERS.has(layer) ||
    !Number.isInteger(zoom) ||
    zoom < 0 ||
    zoom > 19 ||
    !Number.isInteger(tileX) ||
    !Number.isInteger(tileY) ||
    tileX < 0 ||
    tileY < 0 ||
    tileX >= maxTile ||
    tileY >= maxTile
  ) {
    return res.status(400).json({
      error: "Invalid map tile request"
    });
  }

  try {
    const url = new URL(
      `https://tile.openweathermap.org/map/${layer}/${zoom}/${tileX}/${tileY}.png`
    );

    url.searchParams.set("appid", apiKey);

    const response = await fetch(url);

    if (!response.ok) {
      return res.status(response.status).json({
        error: "Weather tile unavailable"
      });
    }

    const image = Buffer.from(
      await response.arrayBuffer()
    );

    res.setHeader("Content-Type", "image/png");
    res.setHeader(
      "Cache-Control",
      "public, s-maxage=300, max-age=300"
    );

    return res.status(200).send(image);

  } catch (error) {
    console.error("Weather tile error:", error.message);

    return res.status(502).json({
      error: "Unable to load weather tile"
    });
  }
}
