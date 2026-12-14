export function initializeAssistant() {

  document
    .getElementById(
      "assistantAskBtn"
    )
    ?.addEventListener(
      "click",
      answerQuestion
    );
}

function answerQuestion() {

  const question =
    document
      .getElementById(
        "assistantQuestion"
      )
      .value
      .toLowerCase();

  const responseBox =
    document.getElementById(
      "assistantResponse"
    );

  const weather =
    window.currentWeatherData;

  const air =
    window.currentAirData;

  if (
    !weather ||
    !responseBox
  ) {
    return;
  }

  let answer =
    "I couldn't understand that question.";

  if (
    question.includes("umbrella") ||
    question.includes("rain")
  ) {

    answer =
      weather.weather[0].main
        .toLowerCase()
        .includes("rain")
      ? "🌧 Yes, carrying an umbrella is recommended."
      : "☀️ No rain is currently expected.";

  }

  else if (
    question.includes("air")
  ) {

    const aqi =
      air?.list?.[0]?.main?.aqi;

    answer =
      aqi >= 4
      ? "🌫 Air quality is poor. Limit outdoor activities."
      : "✅ Air quality is currently acceptable.";
  }

  else if (
    question.includes("hot")
  ) {

    answer =
      weather.main.temp >= 35
      ? "🔥 It is very hot today."
      : "🌤 Temperature is within a comfortable range.";
  }

  else if (
    question.includes("outdoor")
  ) {

    answer =
      weather.main.temp < 35
      && (
        air?.list?.[0]?.main?.aqi || 0
      ) < 4
      ? "✅ Conditions are suitable for outdoor activities."
      : "⚠️ Outdoor activities may not be ideal today.";
  }

  else if (
  question.includes("jog") ||
  question.includes("run")
) {

  answer =
    weather.main.temp < 35 &&
    (air?.list?.[0]?.main?.aqi || 0) < 4

      ? "🏃 Great conditions for jogging today."

      : "⚠️ Conditions are not ideal for jogging.";
}

  else if (
  question.includes("jog") ||
  question.includes("run")
) {

  const aqi =
    air?.list?.[0]?.main?.aqi || 0;

  answer =
    weather.main.temp < 35 && aqi < 4
      ? "🏃 Great conditions for jogging today."
      : "⚠️ Conditions are not ideal for jogging.";
}

else if (
  question.includes("car wash") ||
  question.includes("wash my car")
) {

  const rain =
    weather.weather[0].main
      .toLowerCase()
      .includes("rain");

  answer =
    rain
      ? "🚗 Not recommended. Rain is expected."
      : "✅ Good day to wash your car.";
}

else if (
  question.includes("jacket") ||
  question.includes("coat")
) {

  answer =
    weather.main.temp < 20
      ? "🧥 A jacket is recommended."
      : "☀️ A jacket is probably not necessary.";
}

else if (
  question.includes("travel")
) {

  const aqi =
    air?.list?.[0]?.main?.aqi || 0;

  answer =
    aqi < 4
      ? "✈️ Weather conditions look suitable for travel."
      : "⚠️ Check air quality and alerts before traveling.";
}

else if (
  question.includes("football") ||
  question.includes("soccer")
) {

  answer =
    weather.main.temp < 35
      ? "⚽ Conditions are suitable for football."
      : "🔥 It may be too hot for intense outdoor sports.";
}

  document
  .querySelectorAll(
    ".aiPrompt"
  )
  .forEach(button => {

    button.addEventListener(
      "click",
      () => {

        document.getElementById(
          "assistantQuestion"
        ).value =
          button.textContent;

        answerQuestion();
      }
    );

  });
  
  responseBox.innerHTML =
    `<div class="assistant-answer">${answer}</div>`;
}
