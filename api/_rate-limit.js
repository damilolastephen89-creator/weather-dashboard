import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";

const redis = new Redis({
  url: process.env.KV_REST_API_URL,
  token: process.env.KV_REST_API_TOKEN
});

export const weatherLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(30, "1 m"),
  prefix: "weather-rate-limit"
});

export const mapLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(120, "1 m"),
  prefix: "weather-map-rate-limit"
});

export async function checkRateLimit(req, res, limiter) {
  const forwarded = req.headers["x-forwarded-for"];

  const ip = Array.isArray(forwarded)
    ? forwarded[0]
    : (forwarded || "").split(",")[0].trim();

  const identifier = ip || "unknown";

  const result = await limiter.limit(identifier);

  if (!result.success) {
    const retryAfter = Math.max(
      1,
      Math.ceil((result.reset - Date.now()) / 1000)
    );

    res.setHeader("Retry-After", String(retryAfter));

    res.status(429).json({
      error: "Too many requests. Please try again later."
    });

    return false;
  }

  return true;
}
