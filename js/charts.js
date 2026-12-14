import Chart from "chart.js/auto";

let temperatureChart = null;
let humidityChart = null;
let rainfallChart = null;

console.log(
  "TEMP CANVAS",
  document.getElementById(
    "tempChart"
  )
);

console.log(
  "HUMIDITY CANVAS",
  document.getElementById(
    "humidityChart"
  )
);

console.log(
  "RAIN CANVAS",
  document.getElementById(
    "rainChart"
  )
);

export function renderCharts(forecast) {

  console.log(
  "CHART DATA",
  forecast
);

  console.log(
  "FORECAST LIST",
  forecast.list
);

console.log(
  "FIRST ITEM",
  forecast.list[0]
);

  console.log(
  "FORECAST LIST LENGTH",
  forecast.list.length
);
  
  if (
    !forecast ||
    !forecast.list ||
    !Array.isArray(forecast.list)
  ) {
    return;
  }

  renderTemperatureChart(forecast);
  renderHumidityChart(forecast);
  renderRainfallChart(forecast);
}

function getLabels(forecast) {
  return forecast.list
    .slice(0, 8)
    .map(item =>
      new Date(item.dt_txt)
        .toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit"
        })
    );
}

function renderTemperatureChart(forecast) {

  const canvas =
    document.getElementById(
      "tempChart"
    );

  console.log(
  "TEMPERATURES",
  temperatures
);

  console.log(
  "TEMPERATURES",
  temperatures
);
  
  if (!canvas) return;

  const labels =
    getLabels(forecast);

  const temperatures =
    forecast.list
      .slice(0, 8)
      .map(item =>
        item.main.temp
      );

  if (temperatureChart) {
    temperatureChart.destroy();
  }

  temperatureChart =
    new Chart(canvas, {
      type: "line",
      data: {
        labels,
        datasets: [{
          label:
            "Temperature (°C)",
          data:
            temperatures,
          borderColor:
            "#4facfe",
          backgroundColor:
            "rgba(79,172,254,0.2)",
          fill: true,
          tension: 0.4
        }]
      }
    });
}

function renderHumidityChart(forecast) {

  const canvas =
    document.getElementById(
      "humidityChart"
    );

  console.log(
  "HUMIDITY",
  humidity
);

  console.log(
  "HUMIDITY",
  humidity
);
  
  if (!canvas) return;

  const labels =
    getLabels(forecast);

  const humidity =
    forecast.list
      .slice(0, 8)
      .map(item =>
        item.main.humidity
      );

  if (humidityChart) {
    humidityChart.destroy();
  }

  humidityChart =
    new Chart(canvas, {
      type: "line",
      data: {
        labels,
        datasets: [{
          label:
            "Humidity (%)",
          data:
            humidity,
          borderColor:
            "#10b981",
          backgroundColor:
            "rgba(16,185,129,0.2)",
          fill: true,
          tension: 0.4
        }]
      }
    });
}

function renderRainfallChart(forecast) {

  const canvas =
    document.getElementById(
      "rainChart"
    );

  console.log(
  "RAINFALL",
  rainfall
);

  console.log(
  "RAINFALL",
  rainfall
);
  if (!canvas) return;

  const labels =
    getLabels(forecast);

  const rainfall =
    forecast.list
      .slice(0, 8)
      .map(item =>
        item.rain?.["3h"] || 0
      );

  if (rainfallChart) {
    rainfallChart.destroy();
  }

  rainfallChart =
    new Chart(canvas, {
      type: "bar",
      data: {
        labels,
        datasets: [{
          label:
            "Rainfall (mm)",
          data:
            rainfall,
          backgroundColor:
            "#00bcd4"
        }]
      }
    });
}
