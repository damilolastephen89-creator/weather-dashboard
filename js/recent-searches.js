import { fetchWeather } from "./weather.js";

import {
  getUserData,
  saveUserData
} from "./user-storage.js";

export function initializeRecentSearches() {
  renderRecentSearches();
}

export function saveRecentSearch(city) {
  if (!city) return;

  let recent = getUserData("recentSearches");

  recent = recent.filter(
    item => item.toLowerCase() !== city.toLowerCase()
  );

  recent.unshift(city);

  saveUserData(
    "recentSearches",
    recent.slice(0, 5)
  );

  renderRecentSearches();
}

export function renderRecentSearches() {
  const container =
    document.getElementById("recentSearchesList");

  if (!container) return;

  container.replaceChildren();

  const recent = getUserData("recentSearches");

  recent.forEach(city => {
    const button = document.createElement("button");

    button.type = "button";
    button.className = "recent-city";
    button.textContent = city;

    button.addEventListener("click", () => {
      fetchWeather(city);
    });

    container.appendChild(button);
  });
}
