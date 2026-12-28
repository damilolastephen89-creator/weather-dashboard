import { renderForecast } from "./forecast.js";
import { renderCharts } from "./charts.js";
import { renderAI } from "./ai.js";
import { renderAQI } from "./aqi.js";
import { saveRecentSearch } from "./recent-searches.js";
import { renderAlerts } from "./alerts.js";
import { updateMap } from "./map.js";
import { getUnit } from "./units.js";
import { updateHistory } from "./history.js";
import { updateAnalytics } from "./analytics.js";
import { recordWeatherSearch } from "./user-dashboard.js";
import { fetchCachedWeather } from "./weather-cache.js";

// Prevent older requests from replacing newer searches
let latestRequestId = 0;

// Fetch weather by city
export async function fetchWeather(city) {
  const requestId = ++latestRequestId;

  try {
    const cityName = String(city || "").trim();

    if (!cityName) {
      return;
    }

    const data = await fetchCachedWeather(
      `/api/weather?city=${encodeURIComponent(cityName)}`
    );

    if (requestId !== latestRequestId) {
      return;
    }

    displayWeather(data);

    saveRecentSearch(data.current.name);
    recordWeatherSearch(data.current.name);

  } catch (error) {
    if (requestId !== latestRequestId) return;

    console.error("Weather Error:", error);
    alert("Unable to load weather data.");
  }
}

// Fetch weather using coordinates
export async function fetchWeatherByCoords(lat, lon) {
  const requestId = ++latestRequestId;

  try {
    const latitude = Number(lat);
    const longitude = Number(lon);

    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      Math.abs(latitude) > 90 ||
      Math.abs(longitude) > 180
    ) {
      throw new Error("Invalid location coordinates");
    }

    const data = await fetchCachedWeather(
      `/api/weather?lat=${latitude}&lon=${longitude}`
    );

    if (requestId !== latestRequestId) {
      return;
    }

    displayWeather(data);

  } catch (error) {
    if (requestId !== latestRequestId) return;

    console.error("Location Weather Error:", error);
    alert("Unable to load location weather.");
  }
}

// Display weather across dashboard modules
function displayWeather(data) {
  if (
    !data?.current?.main ||
    !data?.current?.weather?.length ||
    !Array.isArray(data?.forecast?.list)
  ) {
    throw new Error("Invalid weather data received");
  }

  const current = data.current;
  const forecast = data.forecast;
  const air = data.air || null;

  // Make data available to AI Assistant and PDF export
  window.currentWeatherData = current;
  window.currentAirData = air;
  window.currentForecastData = forecast;

  updateCurrent(current);

  // Update weather features
  renderForecast(forecast);
  renderCharts(forecast);
  renderAI(forecast);
  renderAQI(air);
  renderAlerts(forecast, air);

  // Update interactive map
  if (current.coord) {
    updateMap(
      current.coord.lat,
      current.coord.lon,
      current.name
    );
  }

  // Keep optional analytics errors isolated
  try {
    updateHistory(
      current.name,
      current.main.temp
    );
  } catch (error) {
    console.error("History Error:", error);
  }

  try {
    updateAnalytics(
      current.name,
      current,
      air
    );
  } catch (error) {
    console.error("Analytics Error:", error);
  }
}

// Update current weather display
function updateCurrent(data) {
  if (!data) return;

  const cityName =
    document.getElementById("cityName");

  const temperature =
    document.getElementById("temperature");

  const description =
    document.getElementById("description");

  const icon =
    document.getElementById("icon");

  if (cityName) {
    cityName.textContent = data.name || "Unknown City";
  }

  const unit = getUnit();

  if (temperature) {
    const temp = Number(data.main.temp);

    const converted =
      unit === "imperial"
        ? temp * 9 / 5 + 32
        : temp;

    temperature.textContent =
      `${Math.round(converted)}°${
        unit === "imperial" ? "F" : "C"
      }`;
  }

  if (description) {
    description.textContent =
      data.weather[0].description || "";
  }

  if (icon) {
    const iconCode = data.weather[0].icon;

    if (
      typeof iconCode === "string" &&
      /^[0-9]{2}[dn]$/.test(iconCode)
    ) {
      icon.src =
        `https://openweathermap.org/img/wn/${iconCode}@2x.png`;

      icon.alt = data.weather[0].description || "Weather";
    } else {
      icon.removeAttribute("src");
      icon.alt = "Weather icon unavailable";
    }
  }
}
