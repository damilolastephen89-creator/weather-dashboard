let currentUnit =
  localStorage.getItem("unit")
  || "metric";

export function getUnit() {
  return currentUnit;
}

export function initializeUnits() {

  const button =
    document.getElementById(
      "unitToggle"
    );

  if (!button) {
    return;
  }

  updateButton();

  button.addEventListener(
    "click",
    () => {

      currentUnit =
        currentUnit === "metric"
          ? "imperial"
          : "metric";

      localStorage.setItem(
        "unit",
        currentUnit
      );

      updateButton();

      location.reload();
    }
  );
}

function updateButton() {

  const button =
    document.getElementById(
      "unitToggle"
    );

  if (!button) {
    return;
  }

  button.textContent =
    currentUnit === "metric"
      ? "°C"
      : "°F";
}
