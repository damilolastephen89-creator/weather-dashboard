// Weather Dashboard v11.1 - Secure AI Weather Assistant

export function initializeAssistant() {
  const askBtn = document.getElementById("assistantAskBtn");
  const input = document.getElementById("assistantQuestion");

  if (!askBtn || !input) return;

  askBtn.addEventListener("click", answerQuestion);

  input.addEventListener("keydown", event => {
    if (event.key === "Enter") {
      event.preventDefault();
      answerQuestion();
    }
  });

  document.querySelectorAll(".aiPrompt").forEach(button => {
    button.addEventListener("click", () => {
      input.value = button.textContent.trim();
      answerQuestion();
    });
  });
}

function answerQuestion() {
  const input = document.getElementById("assistantQuestion");
  const responseBox = document.getElementById("assistantResponse");

  if (!input || !responseBox) return;

  const question = input.value.trim().toLowerCase();

  if (!question) {
    displayAnswer(responseBox, "Please ask a weather question.");
    return;
  }

  const weather = window.currentWeatherData;
  const air = window.currentAirData;
  const forecast = window.currentForecastData;

  if (!weather?.main || !weather?.weather?.[0]) {
    displayAnswer(
      responseBox,
      "Weather data is loading. Please try again shortly."
    );
    return;
  }

  const temperature = Number(weather.main.temp);
  const humidity = Number(weather.main.humidity);
  const wind = Number(weather.wind?.speed || 0);

  const aqi = Number(air?.list?.[0]?.main?.aqi);

  const condition =
    weather.weather[0].main.toLowerCase();

  const rainNow =
    condition.includes("rain") ||
    condition.includes("drizzle") ||
    condition.includes("thunderstorm");

  const forecastRain =
    Array.isArray(forecast?.list) &&
    forecast.list.slice(0, 8).some(item =>
      (item.pop || 0) >= 0.5 ||
      (item.rain?.["3h"] || 0) > 0
    );

  const rainExpected = rainNow || forecastRain;

  const poorAirQuality =
    Number.isFinite(aqi) && aqi >= 4;

  const extremeHeat = temperature >= 35;
  const strongWind = wind >= 10;

  const goodOutdoorWeather =
    !rainExpected &&
    !poorAirQuality &&
    !extremeHeat &&
    !strongWind;

  let answer = "";

  // Umbrella and rainfall
  if (
    question.includes("umbrella") ||
    question.includes("rain")
  ) {
    answer = rainExpected
      ? "☔ Rain is occurring or forecast. Carrying an umbrella is recommended."
      : "☀️ No significant rain is indicated in the available forecast.";

  }

  // Air quality
  else if (
    question.includes("air quality") ||
    question.includes("pollution") ||
    question.includes("aqi")
  ) {
    if (!Number.isFinite(aqi)) {
      answer = "🌫 Air quality information is currently unavailable.";
    } else if (poorAirQuality) {
      answer = "⚠️ Air quality is poor. Consider limiting prolonged outdoor activities.";
    } else {
      answer = "✅ Air quality is currently rated fair to moderate or better.";
    }

  }

  // Jogging and running
  else if (
    question.includes("jog") ||
    question.includes("run") ||
    question.includes("exercise")
  ) {
    answer = goodOutdoorWeather
      ? "🏃 Conditions look suitable for outdoor exercise. Stay hydrated."
      : "⚠️ Conditions may not be ideal for outdoor exercise. Check heat, rain, wind, and air quality.";

  }

  // Car washing
  else if (
    question.includes("car wash") ||
    question.includes("wash my car")
  ) {
    answer = rainExpected
      ? "🚗 Rain is possible. Consider postponing your car wash."
      : "✅ No significant rain is indicated in the available forecast. Car washing looks reasonable.";

  }

  // Jacket
  else if (
    question.includes("jacket") ||
    question.includes("coat")
  ) {
    answer = temperature < 20
      ? "🧥 A jacket may be useful in these cooler conditions."
      : "☀️ A heavy jacket probably isn't necessary.";

  }

  // Football
  else if (
    question.includes("football") ||
    question.includes("soccer")
  ) {
    answer = goodOutdoorWeather
      ? "⚽ Conditions look suitable for football."
      : "⚠️ Check the forecast before playing football. Heat, rain, wind, or poor air quality may make conditions unsuitable.";

  }

  // Travel
  else if (question.includes("travel")) {
    answer = goodOutdoorWeather
      ? "✈️ Local weather conditions look generally favorable, but check your route and destination."
      : "⚠️ Weather may affect your journey. Check conditions along your route before traveling.";

  }

  // Outdoor activities
  else if (question.includes("outdoor")) {
    answer = goodOutdoorWeather
      ? "🌳 Conditions look suitable for outdoor activities."
      : "⚠️ Outdoor conditions may be unfavorable. Review the current weather and forecast.";

  }

  // Temperature
  else if (
    question.includes("temperature") ||
    question.includes("hot") ||
    question.includes("cold")
  ) {
    answer = extremeHeat
      ? `🔥 It is hot, with a temperature of ${temperature.toFixed(1)}°C. Stay hydrated.`
      : `🌡 The current temperature is ${temperature.toFixed(1)}°C.`;

  }

  // Humidity
  else if (question.includes("humidity")) {
    answer = Number.isFinite(humidity)
      ? `💧 Current humidity is ${humidity}%.`
      : "Humidity information is unavailable.";

  }

  // General weather
  else if (
    question.includes("weather") ||
    question.includes("today")
  ) {
    answer =
      `🌦 Current weather in ${weather.name}: ` +
      `${temperature.toFixed(1)}°C, ` +
      `${weather.weather[0].description}.`;

  }

  // Unknown question
  else {
    answer =
      "🤖 I can help with rainfall, umbrellas, air quality, temperature, jogging, football, travel, clothing, and outdoor activities.";
  }

  displayAnswer(responseBox, answer);
}

// Safe rendering without HTML injection
function displayAnswer(container, message) {
  container.replaceChildren();

  const card = document.createElement("div");
  card.className = "assistant-answer";
  card.textContent = message;

  container.appendChild(card);
}
