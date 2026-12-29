import {
  describe,
  it,
  expect,
  vi,
  beforeEach
} from "vitest";

const mocks = vi.hoisted(() => ({
  limit: vi.fn()
}));

vi.mock("@upstash/redis", () => ({
  Redis: class {
    constructor() {}
  }
}));

vi.mock("@upstash/ratelimit", () => ({
  Ratelimit: class {
    constructor() {
      this.limit = mocks.limit;
    }

    static slidingWindow() {
      return {};
    }
  }
}));

import {
  checkRateLimit,
  weatherLimiter,
  mapLimiter
} from "../api/_rate-limit.js";

function createResponse() {
  return {
    statusCode: 200,
    headers: {},
    body: null,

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

function createRequest(ip = "192.0.2.1") {
  return {
    headers: {
      "x-forwarded-for": ip
    }
  };
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("Redis Rate Limiting", () => {

  it("allows requests within the limit", async () => {
    mocks.limit.mockResolvedValue({
      success: true,
      reset: Date.now() + 60000
    });

    const res = createResponse();

    const allowed = await checkRateLimit(
      createRequest(),
      res,
      weatherLimiter
    );

    expect(allowed).toBe(true);
    expect(res.statusCode).toBe(200);
  });

  it("blocks requests exceeding the limit", async () => {
    mocks.limit.mockResolvedValue({
      success: false,
      reset: Date.now() + 30000
    });

    const res = createResponse();

    const allowed = await checkRateLimit(
      createRequest(),
      res,
      weatherLimiter
    );

    expect(allowed).toBe(false);
    expect(res.statusCode).toBe(429);
    expect(res.body.error).toContain("Too many requests");
  });

  it("includes Retry-After when blocked", async () => {
    mocks.limit.mockResolvedValue({
      success: false,
      reset: Date.now() + 30000
    });

    const res = createResponse();

    await checkRateLimit(
      createRequest(),
      res,
      weatherLimiter
    );

    expect(Number(res.headers["Retry-After"]))
      .toBeGreaterThan(0);
  });

  it("uses the forwarded client IP", async () => {
    mocks.limit.mockResolvedValue({
      success: true
    });

    await checkRateLimit(
      createRequest("203.0.113.10"),
      createResponse(),
      weatherLimiter
    );

    expect(mocks.limit)
      .toHaveBeenCalledWith("203.0.113.10");
  });

  it("handles missing IP addresses", async () => {
    mocks.limit.mockResolvedValue({
      success: true
    });

    await checkRateLimit(
      { headers: {} },
      createResponse(),
      weatherLimiter
    );

    expect(mocks.limit)
      .toHaveBeenCalledWith("unknown");
  });

  it("uses the map rate limiter", async () => {
    mocks.limit.mockResolvedValue({
      success: true
    });

    const allowed = await checkRateLimit(
      createRequest(),
      createResponse(),
      mapLimiter
    );

    expect(allowed).toBe(true);
  });

  it("propagates Redis errors", async () => {
    mocks.limit.mockRejectedValue(
      new Error("Redis unavailable")
    );

    await expect(
      checkRateLimit(
        createRequest(),
        createResponse(),
        weatherLimiter
      )
    ).rejects.toThrow("Redis unavailable");
  });

});
