// A tiny in-memory log of every API call the app makes.
// The global fetch() is wrapped once, so any component that calls the API is
// recorded automatically - perfect for showing the API calls during a viva.

const listeners = new Set();
let entries = [];
let idCounter = 0;

function emit() {
  listeners.forEach((listener) => listener(entries));
}

// A component calls subscribe() to be notified whenever a new call is logged.
export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getEntries() {
  return entries;
}

export function clearEntries() {
  entries = [];
  emit();
}

function record(entry) {
  // Newest first, and only keep the last 50 calls.
  entries = [entry, ...entries].slice(0, 50);
  emit();
}

// Turn a full URL into a short, readable path (e.g. /api/v1/parcels).
function shortPath(url) {
  try {
    return new URL(url, window.location.origin).pathname;
  } catch (err) {
    return url;
  }
}

// Wrap the browser's fetch - but only once.
if (!window.__swiftFetchWrapped) {
  window.__swiftFetchWrapped = true;
  const originalFetch = window.fetch.bind(window);

  window.fetch = async (input, init) => {
    const method =
      (init && init.method) || (input && input.method) || 'GET';
    const url = typeof input === 'string' ? input : input.url;
    const startedAt = Date.now();

    try {
      const response = await originalFetch(input, init);
      record({
        id: (idCounter += 1),
        method: method.toUpperCase(),
        path: shortPath(url),
        status: response.status,
        ok: response.ok,
        cache: response.headers.get('X-Cache'),
        timeMs: Date.now() - startedAt,
        at: new Date()
      });
      return response;
    } catch (err) {
      record({
        id: (idCounter += 1),
        method: method.toUpperCase(),
        path: shortPath(url),
        status: 'ERR',
        ok: false,
        cache: null,
        timeMs: Date.now() - startedAt,
        at: new Date()
      });
      throw err;
    }
  };
}
