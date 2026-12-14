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

export async function fetchWeather(city) {
  try {
    const response = await fetch(
      `/api/weather?city=${encodeURIComponent(city)}`
    );

    if (!response.ok) {
      throw new Error(`Weather request failed: ${response.status}`);
    }

    const data = await response.json();

    console.log("WEATHER DATA", data);

    saveRecentSearch(city);

    updateCurrent(data.current);

console.log("CURRENT OK");

renderForecast(data.forecast);
console.log("FORECAST OK");

renderAI(data.forecast);
console.log("AI OK");

renderAQI(data.air);
console.log("AQI OK");

renderAlerts(data.forecast, data.air);
console.log("ALERTS OK");

window.currentWeatherData = data.current;
window.currentAirData = data.air;
console.log("WINDOW DATA OK");

updateMap(
  data.current.coord.lat,
  data.current.coord.lon,
  data.current.name
);
console.log("MAP OK");
    
    try {
      updateHistory(
        data.current.name,
        data.current.main.temp
      );
    } catch (error) {
      console.error("History Error:", error);
    }

    try {
      updateAnalytics(
        data.current.name,
        data.current,
        data.air
      );
    } catch (error) {
      console.error("Analytics Error:", error);
    }

    try {

  renderAlerts(
    data.forecast,
    data.air
  );

  console.log(
    "ALERTS OK"
  );

} catch (error) {

  console.error(
    "ALERTS ERROR:",
    error
  );
}
    
    updateMap(
      data.current.coord.lat,
      data.current.coord.lon,
      data.current.name
    );

  } catch (error) {
    console.error("Weather Error:", error);
    alert("Unable to load weather data.");
  }
}

export async function fetchWeatherByCoords(lat, lon) {
  try {
    const response = await fetch(
      `/api/weather?lat=${lat}&lon=${lon}`
    );

    if (!response.ok) {
      throw new Error(
        `Location weather request failed: ${response.status}`
      );
    }

    const data = await response.json();

    updateCurrent(data.current);

console.log("CURRENT OK");

renderForecast(data.forecast);
console.log("FORECAST OK");

renderAI(data.forecast);
console.log("AI OK");

renderAQI(data.air);
console.log("AQI OK");

renderAlerts(data.forecast, data.air);
console.log("ALERTS OK");

window.currentWeatherData = data.current;
window.currentAirData = data.air;
console.log("WINDOW DATA OK");

updateMap(
  data.current.coord.lat,
  data.current.coord.lon,
  data.current.name
);
console.log("MAP OK");
    
    try {
      updateHistory(
        data.current.name,
        data.current.main.temp
      );
    } catch (error) {
      console.error("History Error:", error);
    }

    try {
      updateAnalytics(
        data.current.name,
        data.current,
        data.air
      );
    } catch (error) {
      console.error("Analytics Error:", error);
    }

    updateMap(
      data.current.coord.lat,
      data.current.coord.lon,
      data.current.name
    );
    
  } catch (error) {
    console.error(
      "Location Weather Error:",
      error
    );
    alert(
      "Unable to load location weather."
    );
  }
}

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
    cityName.textContent = data.name;
  }

  const unit = getUnit();

  if (temperature) {
    const value =
      unit === "metric"
        ? data.main.temp
        : (data.main.temp * 9 / 5) + 32;

    temperature.textContent =
      `${Math.round(value)}°${unit === "metric" ? "C" : "F"}`;
  }

  if (description) {
    description.textContent =
      data.weather[0].description;
  }

  if (icon) {
    icon.src =
      `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

    icon.alt =
      data.weather[0].description;
  }
}
