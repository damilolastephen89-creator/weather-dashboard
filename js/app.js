import {
  fetchWeather,
  fetchWeatherByCoords
} from "./weather.js";

import {
  initializeUserDashboard,
  renderUserDashboard
} from "./user-dashboard.js";

import { initializeTheme } from "./theme.js";
import { initializeModal } from "./modal.js";
import { initializeGeolocation } from "./geolocation.js";
import { initializeFavorites } from "./favorites.js";
import { initializeRecentSearches } from "./recent-searches.js";
import { initializePWA } from "./pwa.js";
import { initializeMap } from "./map.js";
import { initializeUnits } from "./units.js";

import {
  enableNotifications
} from "./notifications.js";

import {
  login,
  logout,
  renderUser
} from "./auth.js";

import {
  compareCities
} from "./comparison.js";

import {
  exportWeatherReport
} from "./pdf-export.js";

import {
  initializeAssistant
} from "./assistant.js";

document.addEventListener(
  "DOMContentLoaded",
  async () => {

    initializeTheme();
    initializeModal();
    initializeGeolocation();
    initializeFavorites();
    initializeUnits();
    initializeRecentSearches();
    initializePWA();
    initializeMap();
    initializeAssistant();
    initializeUserDashboard();
    
    renderUser();

    document
      .getElementById(
        "enableNotifications"
      )
      ?.addEventListener(
        "click",
        enableNotifications
      );

    document
      .getElementById(
        "compareBtn"
      )
      ?.addEventListener(
        "click",
        compareCities
      );

    document
      .getElementById(
        "exportPdfBtn"
      )
      ?.addEventListener(
        "click",
        () => {

          exportWeatherReport(
            window.currentWeatherData,
            window.currentAirData,
            window.currentAlerts || []
          );

        }
      );

    document
      .getElementById(
        "loginBtn"
      )
      ?.addEventListener(
        "click",
        () => {

          const user =
            localStorage.getItem(
              "weatherUser"
            );

          if (user) {
            logout();
          } else {
            login();
          }

        }
      );

    const searchBtn =
      document.getElementById(
        "searchBtn"
      );

    if (searchBtn) {

      searchBtn.addEventListener(
        "click",
        async () => {

          const city =
            document
              .getElementById(
                "cityInput"
              )
              .value
              .trim();

          if (!city) {
            return;
          }

          await fetchWeather(
            city
          );

        }
      );
    }

    if (
      navigator.geolocation
    ) {

      navigator.geolocation
        .getCurrentPosition(

          async (
            position
          ) => {

            await fetchWeatherByCoords(
              position.coords.latitude,
              position.coords.longitude
            );

          },

          async () => {

            await fetchWeather(
              "Lagos"
            );

          }

        );

    } else {

      await fetchWeather(
        "Lagos"
      );

    }

  }
);
