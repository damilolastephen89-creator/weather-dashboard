import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach
} from "vitest";

vi.mock("../api/_rate-limit.js", () => ({
  weatherLimiter: {},
  checkRateLimit: vi.fn(async () => true)
}));

import handler from "../api/weather.js";

const mockWeather = {
  name: "Lagos",
  coord: { lat: 6.52, lon: 3.38 },
  main: { temp: 30, humidity: 75 },
  wind: { speed: 4 },
  weather: [
    { main: "Clouds", description: "cloudy" }
  ]
};

const mockForecast = {
  list: [
    {
      dt: 1700000000,
      main: { temp: 29, humidity: 80 },
      weather: [{ description: "cloudy" }]
    }
  ]
};

const mockAir = {
  list: [{ main: { aqi: 2 } }]
};

function createResponse() {
  return {
    statusCode: 200,
    headers: {},

    setHeader(name, value) {
      this.headers[name] = value;
      return this;
    },

    status(code) {
      this.statusCode = code;
      return this;
    },

    json(data) {
      this.body = data;
      return this;
    }
  };
}

function mockFetchSuccess() {
  vi.stubGlobal(
    "fetch",
    vi.fn(async url => {
      const path = String(url);

      let data = mockWeather;

      if (path.includes("/forecast?")) {
        data = mockForecast;
      }

      if (path.includes("/air_pollution?")) {
        data = mockAir;
      }

      return {
        ok: true,
        status: 200,
        json: async () => data
      };
    })
  );
}

beforeEach(() => {
  vi.stubEnv(
    "OPENWEATHER_API_KEY",
    "test-key"
  );

  mockFetchSuccess();
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("Weather API", () => {

  it("returns current weather and forecast", async () => {
    const req = {
      method: "GET",
      query: { city: "Lagos" }
    };

    const res = createResponse();

    await handler(req, res);

    expect(res.statusCode).toBe(200);
    expect(res.body.current.name).toBe("Lagos");
    expect(res.body.forecast.list).toHaveLength(1);
    expect(res.body.air.list[0].main.aqi).toBe(2);
  });

  it("rejects missing city and coordinates", async () => {
    const req = {
      method: "GET",
      query: {}
    };

    const res = createResponse();

    await handler(req, res);

    expect(res.statusCode).toBe(400);
  });

  it("rejects invalid latitude", async () => {
    const req = {
      method: "GET",
      query: {
        lat: "200",
        lon: "3.38"
      }
    };

    const res = createResponse();

    await handler(req, res);

    expect(res.statusCode).toBe(400);
  });

  it("rejects invalid longitude", async () => {
    const req = {
      method: "GET",
      query: {
        lat: "6.52",
        lon: "500"
      }
    };

    const res = createResponse();

    await handler(req, res);

    expect(res.statusCode).toBe(400);
  });

  it("rejects unsupported HTTP methods", async () => {
    const req = {
      method: "POST",
      query: { city: "Lagos" }
    };

    const res = createResponse();

    await handler(req, res);

    expect(res.statusCode).toBe(405);
  });

  it("rejects excessively long city names", async () => {
    const req = {
      method: "GET",
      query: {
        city: "L".repeat(101)
      }
    };

    const res = createResponse();

    await handler(req, res);

    expect(res.statusCode).toBe(400);
  });

  it("returns 404 when a city is not found", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: false,
        status: 404
      }))
    );

    const req = {
      method: "GET",
      query: {
        city: "InvalidCity"
      }
    };

    const res = createResponse();

    await handler(req, res);

    expect(res.statusCode).toBe(404);
  });

});
