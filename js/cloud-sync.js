import { getGraphToken } from "./auth.js";

import {
  getUserData,
  saveUserData,
  getCurrentUser
} from "./user-storage.js";

const GRAPH = "https://graph.microsoft.com/v1.0";

const FILE_NAME = "weather-preferences.json";

async function graphRequest(path, options = {}) {
  const token = await getGraphToken();

  return fetch(`${GRAPH}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      ...options.headers
    }
  });
}

function getPreferences() {
  return {
    version: 1,
    savedAt: new Date().toISOString(),
    favorites: getUserData("favorites", []),
    recentSearches: getUserData("recentSearches", []),
    unit: getUserData("unit", "metric")
  };
}

export async function saveToCloud() {
  if (!getCurrentUser()) {
    throw new Error("Sign in with Microsoft first.");
  }

  const folder = await graphRequest(
    "/me/drive/special/approot"
  );

  if (!folder.ok) {
    throw new Error("Could not access OneDrive app folder.");
  }

  const response = await graphRequest(
    `/me/drive/special/approot:/${FILE_NAME}:/content`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(getPreferences())
    }
  );

  if (!response.ok) {
    throw new Error(
      `Cloud save failed: ${response.status}`
    );
  }

  return true;
}

export async function restoreFromCloud() {
  if (!getCurrentUser()) {
    throw new Error("Sign in with Microsoft first.");
  }

  const response = await graphRequest(
    `/me/drive/special/approot:/${FILE_NAME}:/content`
  );

  if (response.status === 404) {
    throw new Error("No cloud backup found yet.");
  }

  if (!response.ok) {
    throw new Error(
      `Cloud restore failed: ${response.status}`
    );
  }

  const preferences = await response.json();

  if (
    !preferences ||
    !Array.isArray(preferences.favorites) ||
    !Array.isArray(preferences.recentSearches) ||
    !["metric", "imperial"].includes(preferences.unit)
  ) {
    throw new Error("Cloud backup contains invalid data.");
  }

  saveUserData("favorites", preferences.favorites);
  saveUserData("recentSearches", preferences.recentSearches);
  saveUserData("unit", preferences.unit);

  return true;
}
