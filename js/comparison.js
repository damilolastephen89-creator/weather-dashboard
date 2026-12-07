const API_KEY =
  "03b75e0fe58fd7b7b99d59ece49b234c";

export async function
compareCities() {

  const cityOne =
    document
      .getElementById(
        "cityOne"
      )
      .value
      .trim();

  const cityTwo =
    document
      .getElementById(
        "cityTwo"
      )
      .value
      .trim();

  if (
    !cityOne ||
    !cityTwo
  ) {
    return;
  }

  const [first, second] =
    await Promise.all([

      fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${cityOne}&units=metric&appid=${API_KEY}`
      ).then(r => r.json()),

      fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${cityTwo}&units=metric&appid=${API_KEY}`
      ).then(r => r.json())

    ]);

  renderComparison(
    first,
    second
  );
}

function renderComparison(
  city1,
  city2
) {

  const container =
    document.getElementById(
      "comparisonResults"
    );

  container.innerHTML = `

    <div class="compare-card">

      <h3>${city1.name}</h3>

      <p>
        🌡 ${city1.main.temp}°C
      </p>

      <p>
        💧 ${city1.main.humidity}%
      </p>

      <p>
        💨 ${city1.wind.speed}
      </p>

    </div>

    <div class="compare-card">

      <h3>${city2.name}</h3>

      <p>
        🌡 ${city2.main.temp}°C
      </p>

      <p>
        💧 ${city2.main.humidity}%
      </p>

      <p>
        💨 ${city2.wind.speed}
      </p>

    </div>

  `;
}
