import Chart from "chart.js/auto";
import { getUnit } from "./units.js";

const charts = {
  temperature: null,
  humidity: null,
  rainfall: null
};

function getLabels(items) {
  return items.map(item =>
    new Date(item.dt * 1000).toLocaleString([], {
      weekday: "short",
      hour: "2-digit"
    })
  );
}

function updateChart(id, type, label, labels, values, color) {
  const canvas = document.getElementById(id);

  if (!canvas) return;

  const existing = Chart.getChart(canvas);

  if (existing && existing.config.type !== type) {
    existing.destroy();
  }

  const chart = Chart.getChart(canvas);

  if (chart) {
    chart.data.labels = labels;
    chart.data.datasets[0].label = label;
    chart.data.datasets[0].data = values;
    chart.update("none");
    return;
  }

  new Chart(canvas, {
    type,
    data: {
      labels,
      datasets: [{
        label,
        data: values,
        borderColor: color,
        backgroundColor: color,
        tension: 0.35,
        fill: false
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      plugins: {
        legend: {
          display: true
        }
      }
    }
  });
}

export function renderCharts(forecast) {
  if (!Array.isArray(forecast?.list)) return;

  const items = forecast.list.slice(0, 8);

  if (!items.length) return;

  const labels = getLabels(items);
  const unit = getUnit();

  const temperatures = items.map(item => {
    const temp = Number(item.main?.temp);

    if (!Number.isFinite(temp)) return null;

    return unit === "imperial"
      ? temp * 9 / 5 + 32
      : temp;
  });

  const humidity = items.map(item => {
    const value = Number(item.main?.humidity);

    return Number.isFinite(value)
      ? value
      : null;
  });

  const rainfall = items.map(item =>
    Number(item.rain?.["3h"] || 0)
  );

  updateChart(
    "tempChart",
    "line",
    `Temperature (${unit === "imperial" ? "°F" : "°C"})`,
    labels,
    temperatures,
    "#4facfe"
  );

  updateChart(
    "humidityChart",
    "line",
    "Humidity (%)",
    labels,
    humidity,
    "#10b981"
  );

  updateChart(
    "rainChart",
    "bar",
    "Rainfall (mm)",
    labels,
    rainfall,
    "#00bcd4"
  );
}
