import { fetchWeather, fetchWeatherByCoords } from "./weather.js";

import { initializeUserDashboard } from "./user-dashboard.js";
import { initializeTheme } from "./theme.js";
import { initializeModal } from "./modal.js";
import { initializeGeolocation } from "./geolocation.js";
import { initializeFavorites } from "./favorites.js";
import { initializeRecentSearches } from "./recent-searches.js";
import { initializePWA } from "./pwa.js";
import { initializeMap } from "./map.js";
import { initializeUnits } from "./units.js";
import { initializeAssistant } from "./assistant.js";

import { enableNotifications } from "./notifications.js";

import { login, logout, renderUser } from "./auth.js";

import { compareCities } from "./comparison.js";

import { exportWeatherReport } from "./pdf-export.js";

import {
  saveToCloud,
  restoreFromCloud
} from "./cloud-sync.js";

import {
  login,
  logout,
  renderUser,
  restoreMicrosoftSession
} from "./auth.js";

// Initialize Weather Dashboard
document.addEventListener("DOMContentLoaded", async () => {

  const cloudStatus =
  document.getElementById("cloudSyncStatus");

document.getElementById("saveCloudBtn")
  ?.addEventListener("click", async () => {
    try {
      if (cloudStatus) cloudStatus.textContent = "Saving...";

      await saveToCloud();

      if (cloudStatus) {
        cloudStatus.textContent = "✅ Saved to OneDrive!";
      }
    } catch (error) {
      console.error("Cloud save error:", error);

      if (cloudStatus) {
        cloudStatus.textContent = `❌ ${error.message}`;
      }
    }
  });

document.getElementById("restoreCloudBtn")
  ?.addEventListener("click", async () => {
    try {
      if (cloudStatus) cloudStatus.textContent = "Restoring...";

      await restoreFromCloud();

      if (cloudStatus) {
        cloudStatus.textContent = "✅ Preferences restored!";
      }

      location.reload();
    } catch (error) {
      console.error("Cloud restore error:", error);

      if (cloudStatus) {
        cloudStatus.textContent = `❌ ${error.message}`;
      }
    }
  });
  
  console.log("Weather Dashboard initializing...");

  // Initialize dashboard features
  initializeTheme();
  initializeModal();
  initializeGeolocation();
  initializeFavorites();
  initializeUnits();
  initializeRecentSearches();
  initializePWA();
  initializeMap();
  initializeAssistant();

  // Initialize personalized dashboard
  initializeUserDashboard();

  // Display Microsoft account information
  await restoreMicrosoftSession();

  // Browser notifications
  const notificationBtn =
    document.getElementById("enableNotifications");

  if (notificationBtn) {
    notificationBtn.addEventListener(
      "click",
      enableNotifications
    );
  }

  // Multi-city comparison
  const compareBtn =
    document.getElementById("compareBtn");

  if (compareBtn) {
    compareBtn.addEventListener(
      "click",
      compareCities
    );
  }

  // PDF weather report
  const exportBtn =
    document.getElementById("exportPdfBtn");

  if (exportBtn) {
    exportBtn.addEventListener("click", () => {

      const weather = window.currentWeatherData;
      const air = window.currentAirData;
      const alerts = window.currentAlerts || [];

      if (!weather) {
        alert("Please load weather data before exporting.");
        return;
      }

      exportWeatherReport(weather, air, alerts);
    });
  }

  // Microsoft authentication
  const loginBtn =
    document.getElementById("loginBtn");

  if (loginBtn) {
    loginBtn.addEventListener("click", async () => {

      try {
        const user =
          localStorage.getItem("weatherUser");

        if (user) {
          await logout();
        } else {
          await login();
        }

      } catch (error) {
        console.error("Authentication error:", error);
      }
    });
  }

  // City search
  const searchBtn =
    document.getElementById("searchBtn");

  const cityInput =
    document.getElementById("cityInput");

  if (searchBtn && cityInput) {

    searchBtn.addEventListener("click", async () => {

      const city = cityInput.value.trim();

      if (!city) {
        alert("Please enter a city name.");
        return;
      }

      await fetchWeather(city);
    });

    // Search when Enter is pressed
    cityInput.addEventListener("keydown", async (event) => {

      if (event.key === "Enter") {
        event.preventDefault();
        searchBtn.click();
      }
    });
  }

  // Load default weather
  try {
    await fetchWeather("Lagos");
  } catch (error) {
    console.error("Default weather loading error:", error);
  }

  console.log("Weather Dashboard initialized successfully.");

});
