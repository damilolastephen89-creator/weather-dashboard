import Chart from "chart.js/auto";

let temperatureChart = null;
let humidityChart = null;
let rainfallChart = null;

export function renderCharts(forecast) {

  alert("renderCharts running");
  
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

  if (!canvas) return;

  const temperatures =
    forecast.list
      .slice(0, 8)
      .map(item => item.main.temp);

  console.log(
    "TEMPERATURES",
    temperatures
  );

  try {

    if (temperatureChart) {
      temperatureChart.destroy();
    }

    temperatureChart =
      new Chart(canvas, {
        type: "line",

        data: {
          labels: [
            "1","2","3","4",
            "5","6","7","8"
          ],

          datasets: [{
            label: "Test",

            data:
              temperatures,

            borderColor:
              "red"
          }]
        }
      });

    console.log(
      "TEMPERATURE CHART CREATED"
    );

  } catch (error) {

    console.error(
      "CHART ERROR",
      error
    );
  }
}
  console.log(
    "Temperature chart created"
  );

} catch (error) {

  console.error(
    "Temperature chart error",
    error
  );
}
  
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

        datasets: [
          {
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
          }
        ]
      },

      options: {
        responsive: true,
        maintainAspectRatio: false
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
   humidityChart
     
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

        datasets: [
          {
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
          }
        ]
      },

      options: {
        responsive: true,
        maintainAspectRatio: false
      }
    });
}

function renderRainfallChart(forecast) {

  const canvas =
    document.getElementById(
      "rainChart"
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

        datasets: [
          {
            label:
              "Rainfall (mm)",

            data:
              rainfall,

            backgroundColor:
              "#00bcd4"
          }
        ]
      },

      options: {
        responsive: true,
        maintainAspectRatio: false
      }
    });
}
