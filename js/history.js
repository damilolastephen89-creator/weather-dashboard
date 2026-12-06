let historyChart;

export function updateHistory(
  city,
  currentTemp
) {

const user =
  JSON.parse(
    localStorage.getItem(
      "weatherUser"
    )
  );

const key =
  user
    ? `history_${user.homeAccountId}_${city}`
    : `history_${city}`;

  history.push({
    date:
      new Date()
        .toLocaleDateString(),
    temp:
      currentTemp
  });

  if (history.length > 7) {

    history.shift();
  }

  localStorage.setItem(
    `history_${city}`,
    JSON.stringify(history)
  );

  renderHistory(history);
}

function renderHistory(
  history
) {

  const canvas =
    document.getElementById(
      "historyChart"
    );

  if (!canvas) {
    return;
  }

  if (historyChart) {
    historyChart.destroy();
  }

  historyChart =
    new Chart(
      canvas,
      {
        type: "line",

        data: {
          labels:
            history.map(
              h => h.date
            ),

          datasets: [
            {
              label:
                "Temperature",

              data:
                history.map(
                  h => h.temp
                ),

              borderColor:
                "#4facfe",

              tension: 0.3
            }
          ]
        }
      }
    );
}
