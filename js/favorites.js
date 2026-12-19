import { fetchWeather } from "./weather.js";

import {
  getUserData,
  saveUserData
} from "./user-storage.js";

export function initializeFavorites() {
  const button =
    document.getElementById("saveFavoriteBtn");

  if (button) {
    button.addEventListener("click", saveCurrentCity);
  }

  renderFavorites();
}

export function saveCurrentCity() {
  const city =
    document.getElementById("cityName")
      ?.textContent.trim();

  if (!city) return;

  const favorites = getUserData("favorites");

  if (!favorites.some(
    item => item.toLowerCase() === city.toLowerCase()
  )) {
    favorites.push(city);
    saveUserData("favorites", favorites);
  }

  renderFavorites();
}

export function removeFavorite(city) {
  const favorites = getUserData("favorites");

  const updated = favorites.filter(
    item => item !== city
  );

  saveUserData("favorites", updated);

  renderFavorites();
}

export function renderFavorites() {
  const container =
    document.getElementById("favoritesList");

  if (!container) return;

  container.replaceChildren();

  const favorites = getUserData("favorites");

  favorites.forEach(city => {
    const button = document.createElement("button");

    button.type = "button";
    button.className = "favorite-city";
    button.textContent = city;

    button.addEventListener("click", () => {
      fetchWeather(city);
    });

    container.appendChild(button);
  });
}
