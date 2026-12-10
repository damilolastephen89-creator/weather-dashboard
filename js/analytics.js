import Chart from "chart.js/auto";

let tempChart;
let aqiChart;
let windChart;

export function updateAnalytics(
  city,
  weatherData,
  airData
) {

  const user =
    JSON.parse(
      localStorage.getItem(
        "weatherUser"
      )
    );

  const key =
    user
      ? `analytics_${user.homeAccountId}_${city}`
      : `analytics_${city}`;

  const analytics =
    JSON.parse(
      localStorage.getItem(key)
    ) || [];

  analytics.push({

    date:
      new Date()
        .toLocaleDateString(),

    temp:
      weatherData.main.temp,

    wind:
      weatherData.wind.speed,

    aqi:
      airData?.list?.[0]?.main?.aqi || 0

  });

  if (analytics.length > 10) {
    analytics.shift();
  }

  localStorage.setItem(
    key,
    JSON.stringify(
      analytics
    )
  );

  renderCharts(
    analytics
  );
}

function renderCharts(
  analytics
) {

  renderTempChart(
    analytics
  );

  renderAQIChart(
    analytics
  );

  renderWindChart(
    analytics
  );
}

function renderTempChart(
  analytics
) {

  const canvas =
    document.getElementById(
      "tempTrendChart"
    );

  if (!canvas) {
    return;
  }

  if (tempChart) {
    tempChart.destroy();
  }

  tempChart =
    new Chart(canvas, {

      type: "line",

      data: {

        labels:
          analytics.map(
            d => d.date
          ),

        datasets: [
          {
            label:
              "Temperature",

            data:
              analytics.map(
                d => d.temp
              ),

            borderColor:
              "#4facfe",

            tension: 0.3
          }
        ]
      }
    });
}

function renderAQIChart(
  analytics
) {

  const canvas =
    document.getElementById(
      "aqiTrendChart"
    );

  if (!canvas) {
    return;
  }

  if (aqiChart) {
    aqiChart.destroy();
  }

  aqiChart =
    new Chart(canvas, {

      type: "bar",

      data: {

        labels:
          analytics.map(
            d => d.date
          ),

        datasets: [
          {
            label:
              "AQI",

            data:
              analytics.map(
                d => d.aqi
              ),

            backgroundColor:
              "#f59e0b"
          }
        ]
      }
    });
}

function renderWindChart(
  analytics
) {

  const canvas =
    document.getElementById(
      "windTrendChart"
    );

  if (!canvas) {
    return;
  }

  if (windChart) {
    windChart.destroy();
  }

  windChart =
    new Chart(canvas, {

      type: "line",

      data: {

        labels:
          analytics.map(
            d => d.date
          ),

        datasets: [
          {
            label:
              "Wind Speed",

            data:
              analytics.map(
                d => d.wind
              ),

            borderColor:
              "#10b981",

            tension: 0.3
          }
        ]
      }
    });
}
