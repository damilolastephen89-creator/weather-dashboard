import { openWeatherModal } from "./modal.js";

export function renderForecast(data) {

  const container =
    document.getElementById(
      "forecast"
    );

  if (!container) {
    return;
  }

  container.innerHTML = "";

  if (
    !data ||
    !data.list
  ) {
    return;
  }

  const unit =
    localStorage.getItem(
      "unit"
    ) || "metric";

  data.list
    .slice(0, 5)
    .forEach(item => {

      const temp =
        unit === "metric"
          ? item.main.temp
          : (item.main.temp * 9 / 5) + 32;

      const card =
        document.createElement(
          "div"
        );

      card.className =
        "forecast-card";

      card.innerHTML = `
        <p>
          ${new Date(
            item.dt_txt
          ).toLocaleString()}
        </p>

        <p>
          ${Math.round(temp)}°${
            unit === "metric"
              ? "C"
              : "F"
          }
        </p>

        <p>
          ${item.weather[0].description}
        </p>
      `;

      card.addEventListener(
        "click",
        () => {
          openWeatherModal(
            item
          );
        }
      );

      container.appendChild(
        card
      );
    });
}
