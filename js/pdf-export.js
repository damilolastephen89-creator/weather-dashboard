import { jsPDF }
from "jspdf";

import {
  recordReportDownload
} from "./user-dashboard.js";

export function exportWeatherReport(
  data,
  airData,
  alerts
) {

  if (!data) {

    alert(
      "Weather data is not available yet."
    );

    return;
  }

  const doc =
    new jsPDF();

  doc.setFontSize(18);

  doc.text(
    "Weather Report",
    20,
    20
  );

  doc.setFontSize(12);

  doc.text(
    `City: ${data.name}`,
    20,
    40
  );

  doc.text(
    `Temperature: ${Math.round(data.main.temp)}°C`,
    20,
    50
  );

  doc.text(
    `Weather: ${data.weather[0].description}`,
    20,
    60
  );

  doc.text(
    `Humidity: ${data.main.humidity}%`,
    20,
    70
  );

  doc.text(
    `Wind: ${data.wind.speed} m/s`,
    20,
    80
  );

  if (
    airData?.list?.[0]
  ) {

    doc.text(
      `AQI: ${airData.list[0].main.aqi}`,
      20,
      90
    );
  }

  if (
    alerts &&
    alerts.length
  ) {

    doc.text(
      "Alerts:",
      20,
      110
    );

    alerts.forEach(
      (
        alert,
        index
      ) => {

        doc.text(
          `• ${alert.message}`,
          20,
          120 +
          (
            index * 10
          )
        );

      }
    );
  }

  doc.text(
    `Generated: ${new Date().toLocaleString()}`,
    20,
    250
  );

  doc.save(
    `Weather_Report_${data.name}.pdf`
  );
}

recordReportDownload();
