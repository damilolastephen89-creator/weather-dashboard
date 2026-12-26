const API_BASE = "https://api.openweathermap.org/data/2.5";

const REQUEST_TIMEOUT = 10000;

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");

    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  const key = process.env.OPENWEATHER_API_KEY;

  if (!key) {
    return res.status(500).json({
      error: "Weather service not configured"
    });
  }

  const { city, lat, lon } = req.query;

  const hasCity = typeof city === "string" && city.trim() !== "";
  const hasCoords = lat !== undefined && lon !== undefined;

  if (hasCity === hasCoords) {
    return res.status(400).json({
      error: "Provide either a city or coordinates"
    });
  }

  let params = new URLSearchParams({
    appid: key,
    units: "metric"
  });

  if (hasCity) {
    const name = city.trim();

    if (name.length > 100) {
      return res.status(400).json({
        error: "City name is too long"
      });
    }

    params.set("q", name);
  } else {
    const latitude = Number(lat);
    const longitude = Number(lon);

    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      return res.status(400).json({
        error: "Invalid coordinates"
      });
    }

    params.set("lat", String(latitude));
    params.set("lon", String(longitude));
  }

  async function fetchJSON(url) {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(REQUEST_TIMEOUT)
    });

    if (!response.ok) {
      const error = new Error(
        `OpenWeather request failed: ${response.status}`
      );

      error.status = 
