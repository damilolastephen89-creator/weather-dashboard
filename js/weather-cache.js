const CACHE_DURATION = 5 * 60 * 1000;

const cache = new Map();
const pendingRequests = new Map();

export async function fetchCachedWeather(url) {
  const now = Date.now();
  const cached = cache.get(url);

  if (cached && now - cached.time < CACHE_DURATION) {
    return cached.data;
  }

  if (pendingRequests.has(url)) {
    return pendingRequests.get(url);
  }

  const request = (async () => {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(
        `Weather request failed: ${response.status}`
      );
    }

    const data = await response.json();

    if (!data.current || !data.forecast) {
      throw new Error("Invalid weather response");
    }

    cache.set(url, {
      data,
      time: Date.now()
    });

    return data;
  })();

  pendingRequests.set(url, request);

  try {
    return await request;
  } finally {
    pendingRequests.delete(url);
  }
}
