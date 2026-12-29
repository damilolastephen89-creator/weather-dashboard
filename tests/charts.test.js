import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach
} from "vitest";

const mocks = vi.hoisted(() => ({
  charts: [],
  getUnit: vi.fn(() => "metric")
}));

vi.mock("chart.js/auto", () => {
  class MockChart {
    constructor(canvas, config) {
      this.canvas = canvas;
      this.config = config;
      this.data = config.data;
      this.destroy = vi.fn();
      this.update = vi.fn();

      mocks.charts.push(this);
    }

    static getChart(canvas) {
      return mocks.charts.find(
        chart => chart.canvas === canvas
      ) || null;
    }
  }

  return { default: MockChart };
});

vi.mock("../js/units.js", () => ({
  getUnit: mocks.getUnit
}));

import { renderCharts } from "../js/charts.js";

const forecast = {
  list: [
    {
      dt: 1700000000,
      main: {
        temp: 30,
        humidity: 75
      },
      rain: {
        "3h": 2.5
      }
    },
    {
      dt: 1700010800,
      main: {
        temp: 28,
        humidity: 80
      },
      rain: {
        "3h": 0
      }
    },
    {
      dt: 1700021600,
      main: {
        temp: 25,
        humidity: 85
      }
    }
  ]
};

beforeEach(() => {
  mocks.charts.length = 0;
  mocks.getUnit.mockReturnValue("metric");

  const elements = {
    tempChart: { id: "tempChart" },
    humidityChart: { id: "humidityChart" },
    rainChart: { id: "rainChart" }
  };

  vi.stubGlobal("document", {
    getElementById: vi.fn(id => elements[id] || null)
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("Weather Chart Data", () => {

  it("creates three weather charts", () => {
    renderCharts(forecast);

    expect(mocks.charts).toHaveLength(3);
  });

  it("uses Celsius in metric mode", () => {
    renderCharts(forecast);

    const chart = mocks.charts[0];

    expect(chart.data.datasets[0].data)
      .toEqual([30, 28, 25]);

    expect(chart.data.datasets[0].label)
      .toContain("°C");
  });

  it("converts Celsius to Fahrenheit", () => {
    mocks.getUnit.mockReturnValue("imperial");

    renderCharts(forecast);

    const chart = mocks.charts[0];

    expect(chart.data.datasets[0].data)
      .toEqual([86, 82.4, 77]);

    expect(chart.data.datasets[0].label)
      .toContain("°F");
  });

  it("renders humidity percentages", () => {
    renderCharts(forecast);

    const chart = mocks.charts[1];

    expect(chart.data.datasets[0].data)
      .toEqual([75, 80, 85]);
  });

  it("renders rainfall in millimeters", () => {
    renderCharts(forecast);

    const chart = mocks.charts[2];

    expect(chart.data.datasets[0].data)
      .toEqual([2.5, 0, 0]);
  });

  it("creates matching forecast labels", () => {
    renderCharts(forecast);

    const chart = mocks.charts[0];

    expect(chart.data.labels).toHaveLength(3);
    expect(chart.data.labels.every(Boolean)).toBe(true);
  });

  it("handles an empty forecast", () => {
    renderCharts({ list: [] });

    expect(mocks.charts).toHaveLength(0);
  });

  it("handles missing forecast data", () => {
    expect(() => renderCharts(null))
      .not.toThrow();

    expect(mocks.charts).toHaveLength(0);
  });

  it("handles invalid temperatures", () => {
    const invalidForecast = {
      list: [{
        dt: 1700000000,
        main: {
          temp: "invalid",
          humidity: 70
        }
      }]
    };

    renderCharts(invalidForecast);

    const chart = mocks.charts[0];

    expect(chart.data.datasets[0].data)
      .toEqual([null]);
  });

});
