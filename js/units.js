import {
  getUserData,
  saveUserData
} from "./user-storage.js";

let currentUnit = "metric";

export function getUnit() {
  return currentUnit;
}

export function initializeUnits() {
  currentUnit = getUserData("unit", "metric");

  updateUnitButton();

  const button =
    document.getElementById("unitToggle");

  if (!button) return;

  button.addEventListener("click", () => {
    currentUnit =
      currentUnit === "metric"
        ? "imperial"
        : "metric";

    saveUserData("unit", currentUnit);

    updateUnitButton();

    location.reload();
  });
}

export function refreshUserUnits() {
  currentUnit = getUserData("unit", "metric");
  updateUnitButton();
}

function updateUnitButton() {
  const button =
    document.getElementById("unitToggle");

  if (!button) return;

  button.textContent =
    currentUnit === "metric" ? "°C" : "°F";
}
