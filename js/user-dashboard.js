import {
  getUserKey,
  getUserData
} from "./user-storage.js";

// Get current Microsoft user
function getUser() {
  try {
    return JSON.parse(
      localStorage.getItem("weatherUser")
    );
  } catch {
    return null;
  }
}

// Update dashboard text
function setText(id, value) {
  const element = document.getElementById(id);

  if (element) {
    element.textContent = String(value);
  }
}

// Initialize dashboard
export function initializeUserDashboard() {
  renderUserDashboard();
}

// Count successful weather searches
export function recordWeatherSearch(city) {
  if (!city) return;

  const countKey = getUserKey("searchCount");
  const lastKey = getUserKey("lastSearch");

  const count =
    Number(localStorage.getItem(countKey)) || 0;

  localStorage.setItem(
    countKey,
    String(count + 1)
  );

  localStorage.setItem(lastKey, city);

  renderUserDashboard();
}

// Count exported PDF reports
export function recordReportDownload() {
  const key = getUserKey("reportCount");

  const count =
    Number(localStorage.getItem(key)) || 0;

  localStorage.setItem(
    key,
    String(count + 1)
  );

  renderUserDashboard();
}

// Render personalized dashboard
export function renderUserDashboard() {
  const dashboard =
    document.getElementById("userDashboard");

  if (!dashboard) return;

  const user = getUser();

  dashboard.hidden = !user;

  if (!user) return;

  // User information
  const name =
    user.name || user.username || "User";

  // Favorite cities
  const favorites =
    getUserData("favorites", []);

  // Search statistics
  const searches =
    Number(
      localStorage.getItem(
        getUserKey("searchCount")
      )
    ) || 0;

  // Report statistics
  const reports =
    Number(
      localStorage.getItem(
        getUserKey("reportCount")
      )
    ) || 0;

  // Last searched city
  const lastSearch =
    localStorage.getItem(
      getUserKey("lastSearch")
    ) || "None";

  // User temperature preference
  const unit =
    getUserData("unit", "metric");

  // Notification permission
  const notifications =
    "Notification" in window &&
    Notification.permission === "granted"
      ? "Enabled"
      : "Not enabled";

  // Update dashboard
  setText(
    "dashboardWelcome",
    `Welcome back, ${name}!`
  );

  setText(
    "dashboardFavorites",
    Array.isArray(favorites)
      ? favorites.length
      : 0
  );

  setText("dashboardSearches", searches);

  setText("dashboardReports", reports);

  setText("dashboardLastSearch", lastSearch);

  setText(
    "dashboardUnit",
    unit === "metric" ? "°C" : "°F"
  );

  setText(
    "dashboardNotifications",
    notifications
  );
}
