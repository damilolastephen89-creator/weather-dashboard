import {
  fetchWeather,
  fetchWeatherByCoords
} from "./weather.js";

export function initializeGeolocation() {

  const locationBtn =
    document.getElementById("locationBtn");

  if (!locationBtn) return;

  locationBtn.addEventListener("click", async () => {

    if (!navigator.geolocation) {
      alert("Geolocation is not supported by this browser.");
      return;
    }

    locationBtn.disabled = true;
    locationBtn.textContent = "📍 Locating...";

    navigator.geolocation.getCurrentPosition(

      async (position) => {
        try {
          const lat = position.coords.latitude;
          const lon = position.coords.longitude;

          console.log("Location:", lat, lon);

          await fetchWeatherByCoords(lat, lon);

        } catch (error) {
          console.error("Location Weather Error:", error);

        } finally {
          locationBtn.disabled = false;
          locationBtn.textContent = "📍 My Location";
        }
      },

      async (error) => {

        console.error("Geolocation Error:", {
          code: error.code,
          message: error.message
        });

        const messages = {
          1: "Location permission was denied.",
          2: "Your location is currently unavailable.",
          3: "Location request timed out."
        };

        alert(
          messages[error.code] ||
          "Unable to determine your location."
        );

        try {
          await fetchWeather("Lagos");
        } finally {
          locationBtn.disabled = false;
          locationBtn.textContent = "📍 My Location";
        }
      },

      {
        enableHighAccuracy: false,
        timeout: 15000,
        maximumAge: 300000
      }
    );
  });
}
