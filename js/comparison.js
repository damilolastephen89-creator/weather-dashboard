import { getUnit } from "./units.js";

export async function compareCities() {
  const firstInput = document.getElementById("cityOne");
  const secondInput = document.getElementById("cityTwo");
  const container = document.getElementById("comparisonResults");

  if (!firstInput || !secondInput || !container) return;

  const cityOne = firstInput.value.trim();
  const cityTwo = secondInput.value.trim();

  if (!cityOne || !cityTwo) {
    container.textContent = "Please enter both city names.";
    return;
  }

  if (cityOne.length > 100 || cityTwo.length > 100) {
    container.textContent = "City names are too long.";
    return;
  }

  container.textContent = "Comparing cities...";

  try {
    const [first, second] = await Promise.all([
      fetchCity(cityOne),
      fetchCity(cityTwo)
    ]);

    renderComparison(first, second, container);

  } catch (error) {
    console.error("Comparison Error:", error);
    container.textContent =
      "Unable to compare cities. Please check the names and try again.";
  }
}

async function fetchCity(city) {
  const response = await fetch(
    `/api/weather?city=${encodeURIComponent(city)}`
  );

  if (!response.ok) {
    throw new Error(`Weather API error: ${response.status}`);
  }

  const data = await response.json();

  if (!data.current?.main || !data.current?.weather?.length) {
    throw new Error("Invalid weather data received.");
  }

  return data;
}

function createElement(tag, text, className) {
  const element = document.createElement(tag);

  if (text !== undefined) {
    element.textContent = String(text);
  }

  if (className) {
    element.className = className;
  }

  return element;
}

function getAQI(airData) {
  const aqi = airData?.list?.[0]?.main?.aqi;

  const levels = {
    1: "Good",
    2: "Fair",
    3: "Moderate",
    4: "Poor",
    5: "Very Poor"
  };

  return levels[aqi] || "Unavailable";
}

function createCityCard(data) {
  const weather = data.current;
  const unit = getUnit();

  const card = createElement("div", undefined, "compare-card");

  const temperature = Number(weather.main.temp);

  const convertedTemp =
    unit === "imperial"
      ? temperature * 9 / 5 + 32
      : temperature;

  const unitSymbol =
    unit === "imperial" ? "°F" : "°C";

  const windSpeed = Number(weather.wind?.speed);

  const windText = Number.isFinite(windSpeed)
    ? `${(windSpeed * 3.6).toFixed(1)} km/h`
    : "Unavailable";

  card.appendChild(
    createElement("h3", weather.name || "Unknown City")
  );

  card.appendChild(
    createElement(
      "p",
      `🌡 Temperature: ${Math.round(convertedTemp)}${unitSymbol}`
    )
  );

  card.appendChild(
    createElement(
      "p",
      `💧 Humidity: ${weather.main.humidity}%`
    )
  );

  card.appendChild(
    createElement("p", `💨 Wind: ${windText}`)
  );

  card.appendChild(
    createElement("p", `🌫 AQI: ${getAQI(data.air)}`)
  );

  card.appendChild(
    createElement(
      "p",
      `🌤 ${weather.weather[0].description}`
    )
  );

  return card;
}

function renderComparison(first, second, container) {
  container.replaceChildren(
    createCityCard(first),
    createCityCard(second)
  );
}
