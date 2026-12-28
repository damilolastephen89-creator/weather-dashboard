let map = null;
let marker = null;
let activeLayer = null;

const weatherLayers = {};

export function initializeMap() {
  const container = document.getElementById("weatherMap");

  if (!container || typeof L === "undefined") {
    console.error("Leaflet map unavailable.");
    return;
  }

  // Prevent duplicate initialization
  if (map) return;

  map = L.map(container, {
    zoomControl: true,
    preferCanvas: true,
    zoomAnimation: true,
    fadeAnimation: false
  }).setView([6.5244, 3.3792], 6);

  // Base map
  L.tileLayer(
    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
      keepBuffer: 2,
      updateWhenIdle: true
    }
  ).addTo(map);

  // Weather overlays through secure Vercel API
  const layers = {
    clouds: "clouds_new",
    rain: "precipitation_new",
    temperature: "temp_new"
  };

  Object.entries(layers).forEach(([name, layer]) => {
    weatherLayers[name] = L.tileLayer(
      `/api/weather-tiles?layer=${layer}&z={z}&x={x}&y={y}`,
      {
        opacity: 0.6,
        maxZoom: 19,
        keepBuffer: 1,
        updateWhenIdle: true
      }
    );
  });

  const buttons = {
    cloudLayerBtn: "clouds",
    rainLayerBtn: "rain",
    tempLayerBtn: "temperature"
  };

  Object.entries(buttons).forEach(([id, name]) => {
    const button = document.getElementById(id);

    if (!button) return;

    button.addEventListener("click", () => {
      toggleWeatherLayer(name);
    });
  });

  console.log("Weather map initialized.");
}

function toggleWeatherLayer(name) {
  if (!map) return;

  const selectedLayer = weatherLayers[name];

  if (!selectedLayer) return;

  // Clicking the active layer turns it off
  if (activeLayer === selectedLayer) {
    map.removeLayer(activeLayer);
    activeLayer = null;
    return;
  }

  // Remove previous weather overlay
  if (activeLayer && map.hasLayer(activeLayer)) {
    map.removeLayer(activeLayer);
  }

  // Display selected overlay
  selectedLayer.addTo(map);
  activeLayer = selectedLayer;
}

export function updateMap(lat, lon, city) {
  if (!map) return;

  const latitude = Number(lat);
  const longitude = Number(lon);

  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    Math.abs(latitude) > 90 ||
    Math.abs(longitude) > 180
  ) {
    return;
  }

  const coordinates = [latitude, longitude];
  const currentCenter = map.getCenter();

  // Avoid unnecessary map movements
  const distance = map.distance(
    currentCenter,
    L.latLng(latitude, longitude)
  );

  if (distance > 100) {
    map.setView(coordinates, 10, {
      animate: false
    });
  }

  // Reuse the existing marker
  if (!marker) {
    marker = L.marker(coordinates).addTo(map);
  } else {
    marker.setLatLng(coordinates);
  }

  // Safely display city name
  const popup = document.createElement("span");
  popup.textContent = String(city || "Location");

  marker.bindPopup(popup).openPopup();
}
