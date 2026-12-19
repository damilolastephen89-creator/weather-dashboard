// Personalized User Dashboard

function getUser() {
  try {
    return JSON.parse(
      localStorage.getItem("weatherUser")
    );
  } catch {
    return null;
  }
}

function getStorageKey(name) {
  const user = getUser();

  return user?.homeAccountId
    ? `${name}_${user.homeAccountId}`
    : name;
}

function readJSON(key, fallback = []) {
  try {
    const value = JSON.parse(
      localStorage.getItem(key)
    );

    return value ?? fallback;
  } catch {
    return fallback;
  }
}

function setText(id, value) {
  const element = document.getElementById(id);

  if (element) {
    element.textContent = String(value);
  }
}

export function initializeUserDashboard() {
  renderUserDashboard();
}

export function recordWeatherSearch(city) {
  if (!city) return;

  const countKey = getStorageKey("searchCount");
  const lastKey = getStorageKey
