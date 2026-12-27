import {
  weatherLimiter,
  checkRateLimit
} from "./_rate-limit.js";

const API_BASE = "https://api.openweathermap.org/data/2.5";

const REQUEST_TIMEOUT = 15000;

async function fetchWeatherJSON(url) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(REQUEST_TIMEOUT)
  });

  if (!response.ok) {
    const error = new Error(
      `OpenWeather returned ${response.status}`
    );

    error.status = response.status;
    throw error;
  }

  return response.json();
}

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");

    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  try {
  const allowed = await checkRateLimit(
    req,
    res,
    weatherLimiter
  );

  if (!allowed) return;

} catch (error) {
  console.error("Rate limiter error:", error);

  return res.status(503).json({
    error: "Weather service temporarily unavailable"
  });
}
  
  const key = process.env.OPENWEATHER_API_KEY;

  if (!key) {
    return res.status(500).json({
      error: "Weather API key not configured"
    });
  }

  const { city, lat, lon } = req.query;

  const hasCity =
    typeof city === "string" && city.trim().length > 0;

  const hasCoords =
    lat !== undefined && lon !== undefined;

  if (hasCity === hasCoords) {
    return res.status(400).json({
      error: "Provide either city or coordinates"
    });
  }

  const params = new URLSearchParams({
    appid: key,
    units: "metric"
  });

  if (hasCity) {
    const cityName = city.trim();

    if (cityName.length > 100) {
      return res.status(400).json({
        error: "City name is too long"
      });
    }

    params.set("q", cityName);

  } else {
    const latitude = Number(lat);
    const longitude = Number(lon);

    if (
      lat === undefined ||
      lon === undefined ||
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

  try {
    const [currentData, forecastData] =
      await Promise.all([
        fetchWeatherJSON(
          `${API_BASE}/weather?${params}`
        ),
        fetchWeatherJSON(
          `${API_BASE}/forecast?${params}`
        )
      ]);

    let airData = null;

    if (currentData?.coord) {
      try {
        const airParams = new URLSearchParams({
          lat: String(currentData.coord.lat),
          lon: String(currentData.coord.lon),
          appid: key
        });

        airData = await fetchWeatherJSON(
          `${API_BASE}/air_pollution?${airParams}`
        );

      } catch (error) {
        console.error(
          "AQI Error:",
          error.message
        );
      }
    }

    res.setHeader(
      "Cache-Control",
      "public, s-maxage=300, stale-while-revalidate=600"
    );

    return res.status(200).json({
      current: currentData,
      forecast: forecastData,
      air: airData
    });

  } catch (error) {
    console.error(
      "Weather API Error:",
      error.message
    );

    if (
      error.name === "TimeoutError" ||
      error.name === "AbortError"
    ) {
      return res.status(504).json({
        error: "Weather service timed out"
      });
    }

    if (error.status === 404) {
      return res.status(404).json({
        error: "City not found"
      });
    }

    if (
      error.status === 401 ||
      error.status === 403
    ) {
      return res.status(502).json({
        error: "Weather provider authorization failed"
      });
    }

    if (error.status === 429) {
      return res.status(503).json({
        error: "Weather provider temporarily busy"
      });
    }

    return res.status(502).json({
      error: "Unable to retrieve weather data"
    });
  }
}
