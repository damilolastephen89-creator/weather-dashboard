import { test, expect } from "@playwright/test";

const mockWeather = {
  current: {
    name: "Lagos",
    coord: { lat: 6.5244, lon: 3.3792 },
    main: {
      temp: 30,
      humidity: 75
    },
    wind: { speed: 4 },
    weather: [{
      main: "Clouds",
      description: "scattered clouds",
      icon: "03d"
    }]
  },

  forecast: {
    list: Array.from({ length: 8 }, (_, i) => ({
      dt: 1700000000 + i * 10800,
      dt_txt: new Date(
        (1700000000 + i * 10800) * 1000
      ).toISOString(),
      main: {
        temp: 28 + i,
        humidity: 70 + i
      },
      wind: { speed: 4 },
      weather: [{
        main: "Clouds",
        description: "scattered clouds"
      }],
      rain: { "3h": i % 2 }
    }))
  },

  air: {
    list: [{
      main: { aqi: 2 }
    }]
  }
};

test.beforeEach(async ({ page }) => {
  // Mock weather API requests
  await page.route("**/api/weather?**", async route => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(mockWeather)
    });
  });

  // Prevent real map tile requests
  await page.route("**/api/weather-tiles?**", route =>
    route.fulfill({
      status: 204,
      body: ""
    })
  );

  await page.route(
    /https:\/\/[abc]\.tile\.openstreetmap\.org\/.*/,
    route => route.abort()
  );
});

test("loads current weather", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.locator("#cityName")
  ).toHaveText("Lagos");

  await expect(
    page.locator("#temperature")
  ).toContainText("30");
});

test("searches for a city", async ({ page }) => {
  await page.goto("/");

  await page.locator("#cityInput").fill("Lagos");
  await page.locator("#searchBtn").click();

  await expect(
    page.locator("#cityName")
  ).toHaveText("Lagos");
});

test("renders weather charts", async ({ page }) => {
  await page.goto("/");

  for (const id of [
    "tempChart",
    "humidityChart",
    "rainChart"
  ]) {
    await expect(
      page.locator(`#${id}`)
    ).toBeVisible();
  }
});

test("switches temperature units", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.locator("#temperature")
  ).toContainText("30°C");

  await page.locator("#unitToggle").click();

  await expect(
    page.locator("#temperature")
  ).toContainText("86°F");
});

test("displays interactive map", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.locator("#weatherMap")
  ).toBeVisible();

  await expect(
    page.locator(".leaflet-container")
  ).toBeVisible();
});

test("has no horizontal mobile overflow", async ({ page }) => {
  await page.goto("/");

  const hasOverflow = await page.evaluate(() =>
    document.documentElement.scrollWidth >
    document.documentElement.clientWidth + 1
  );

  expect(hasOverflow).toBe(false);
});
