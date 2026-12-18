const WINDOW_MS = 60 * 1000;

const Limits = {
  chat: 20,
  pdf: 5,
  image: 5,
};


const store = new Map();

setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of store) {
    if (entry.resetAt <= now) store.delete(key);
  }
}, WINDOW_MS).unref();

const formatTime = (seconds) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
};

export const CheckAgentLimit = async (userId, agent) => {
  const max = Limits[agent] ?? Limits.chat;
  const key = `rate:${userId}:${agent}`;
  const now = Date.now();

  let entry = store.get(key);

  if (!entry || entry.resetAt <= now) {
    entry = { count: 0, resetAt: now + WINDOW_MS };
    store.set(key, entry);
  }

  entry.count++;
  const ttl = Math.ceil((entry.resetAt - now) / 1000);

  if (entry.count > max) {
    const retryAfter = formatTime(ttl);
    const error = new Error(`Rate limit exceeded for ${agent}`);
    error.status = 429;
    error.data = {
      success: false,
      agent,
      limit: max,
      remainingTime: ttl,
      retryAfter,
      message: `You have reached the ${agent} limit (${max} requests/minute). Try again in ${retryAfter}.`,
    };
    throw error;
  }

  return { remaining: max - entry.count, limit: max, reset: ttl };
};