import {
  mapLimiter,
  checkRateLimit
} from "./_rate-limit.js";

const ALLOWED_LAYERS = new Set([
  "clouds_new",
  "precipitation_new",
  "temp_new"
]);

export default async function handler(req, res) {
  // Allow GET requests only
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");

    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  // Check Redis rate limit
  try {
    const allowed = await checkRateLimit(
      req,
      res,
      mapLimiter
    );

    if (!allowed) return;

  } catch (error) {
    console.error("Map rate limiter error:", error);

    return res.status(503).json({
      error: "Map service temporarily unavailable"
    });
  }

  const { layer, z, x, y } = req.query;

  const apiKey = process.env.OPENWEATHER_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error: "Weather API key not configured"
    });
  }

  // Validate tile coordinates
  const zoom = Number(z);
  const tileX = Number(x);
  const tileY = Number(y);

  if (
    !ALLOWED_LAYERS.has(layer) ||
    !Number.isInteger(zoom) ||
    zoom < 0 ||
    zoom > 19 ||
    !Number.isInteger(tileX) ||
    !Number.isInteger(tileY) ||
    tileX < 0 ||
    tileY < 0 ||
    tileX >= 2 ** zoom ||
    tileY >= 2 ** zoom
  ) {
    return res.status(400).json({
      error: "Invalid map tile request"
    });
  }

  try {
    // Build secure OpenWeather URL
    const url = new URL(
      `https://tile.openweathermap.org/map/${layer}/${zoom}/${tileX}/${tileY}.png`
    );

    url.searchParams.set("appid", apiKey);

    // Fetch tile from OpenWeather
    const response = await fetch(url, {
      signal: AbortSignal.timeout(10000)
    });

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
