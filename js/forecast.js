import { openWeatherModal } from "./modal.js";

export function renderForecast(data) {
  const container =
    document.getElementById("forecast");

  if (!container) return;

  container.innerHTML = "";

  if (!data || !data.list) {
    return;
  }

  data.list
    .slice(0, 5)
    .forEach(item => {

      const card =
        document.createElement("div");

      card.className =
        "forecast-card";

      card.innerHTML = `
        <p>
          ${new Date(
            item.dt_txt
          ).toLocaleString()}
        </p>

        <p>
       const unit =
  localStorage.getItem(
    "unit"
  ) || "metric";

const temp =
  unit === "metric"
    ? day.main.temp
    : (day.main.temp * 9/5) + 32;
        </p>

${Math.round(temp)}°${
 unit === "metric"
 ? "C"
 : "F"
}
        <p>
          ${item.weather[0].description}
        </p>
      `;

      card.addEventListener(
        "click",
        () => {
          openWeatherModal(item);
        }
      );

      container.appendChild(card);
    });
}
