// Weather Dashboard v10 - User Dashboard

import { getUserKey } from "./user-storage.js";

function getUser() {
  try {
    return JSON.parse(localStorage.getItem("weatherUser"));
  } catch {
    return null;
  }
}

function storageKey(name) {
  const user = getUser();
  return user?.homeAccountId
    ? `${name}_${user.homeAccountId}`
    : name;
}

function readJSON(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
}

function setText(id, value) {
  const element = document.getElementById(id);
  if (element) element.textContent = String(value);
}

export function initializeUserDashboard() {
  renderUserDashboard();
}

export function recordWeatherSearch(city) {
  if (!city) return;

  const key = storageKey("searchCount");
  const count = Number(localStorage.getItem(key)) || 0;

  localStorage.setItem(key, String(count + 1));
  localStorage.setItem(storageKey("lastSearch"), city);

  renderUserDashboard();
}

export function recordReportDownload() {
  const key = storageKey("reportCount");
  const count = Number(localStorage.getItem(key)) || 0;

  localStorage.setItem(key, String(count + 1));

  renderUserDashboard();
}

export function renderUserDashboard() {
  const dashboard = document.getElementById("userDashboard");
  if (!dashboard) return;

  const user = getUser();
  dashboard.hidden = !user;

  if (!user) return;

  const favorites = readJSON(storageKey("favorites"));

  const searches =
    Number(localStorage.getItem(storageKey("searchCount"))) || 0;

  const reports =
    Number(localStorage.getItem(storageKey("reportCount"))) || 0;

  const lastSearch =
    localStorage.getItem(storageKey("lastSearch")) || "None";

  const unit = localStorage.getItem("unit") || "metric";

  const unit = getUserData("unit", "metric");
  
  const notifications =
    "Notification" in window &&
    Notification.permission === "granted"
      ? "Enabled"
      : "Not enabled";

  setText(
    "dashboardWelcome",
    `Welcome back, ${user.name || user.username || "User"}!`
  );

  setText(
    "dashboardFavorites",
    Array.isArray(favorites) ? favorites.length : 0
  );

  setText("dashboardSearches", searches);
  setText("dashboardReports", reports);
  setText("dashboardLastSearch", lastSearch);
  setText("dashboardUnit", unit === "metric" ? "°C" : "°F");
  setText("dashboardNotifications", notifications);
}
