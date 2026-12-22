let map = null;
let marker = null;

let cloudLayer;
let rainLayer;
let tempLayer;

export function initializeMap() {
  const container = document.getElementById("weatherMap");

  if (!container || typeof L === "undefined") {
    console.error("Leaflet or map container is missing.");
    return;
  }

  if (map) return;

  map = L.map("weatherMap").setView(
    [6.5244, 3.3792],
    6
  );

  // OpenStreetMap base layer
  L.tileLayer(
    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19
    }
  ).addTo(map);

  // Cloud overlay
  cloudLayer = L.tileLayer(
    "/api/weather-tiles?layer=clouds_new&z={z}&x={x}&y={y}",
    {
      opacity: 0.6,
      maxZoom: 19
    }
  );

  // Rainfall overlay
  rainLayer = L.tileLayer(
    "/api/weather-tiles?layer=precipitation_new&z={z}&x={x}&y={y}",
    {
      opacity: 0.6,
      maxZoom: 19
    }
  );

  // Temperature overlay
  tempLayer = L.tileLayer(
    "/api/weather-tiles?layer=temp_new&z={z}&x={x}&y={y}",
    {
      opacity: 0.6,
      maxZoom: 19
    }
  );

  // Cloud button
  document.getElementById("cloudLayerBtn")
    ?.addEventListener("click", () => {
      removeWeatherLayers();
      cloudLayer.addTo(map);
    });

  // Rain button
  document.getElementById("rainLayerBtn")
    ?.addEventListener("click", () => {
      removeWeatherLayers();
      rainLayer.addTo(map);
    });

  // Temperature button
  document.getElementById("tempLayerBtn")
    ?.addEventListener("click", () => {
      removeWeatherLayers();
      tempLayer.addTo(map);
    });

  console.log("Weather map initialized.");
}

function removeWeatherLayers() {
  if (!map) return;

  [cloudLayer, rainLayer, tempLayer].forEach(layer => {
    if (layer && map.hasLayer(layer)) {
      map.removeLayer(layer);
    }
  });
}

export function updateMap(lat, lon, city) {
  if (!map) return;

  const latitude = Number(lat);
  const longitude = Number(lon);

  if (!Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      Math.abs(latitude) > 90 ||
      Math.abs(longitude) > 180) {
    return;
  }

  map.setView([latitude, longitude], 10);

  if (marker) {
    marker.remove();
  }

  marker = L.marker([latitude, longitude])
    .addTo(map)
    .bindPopup(document.createTextNode(String(city || "Location")).textContent)
    .openPopup();
}
