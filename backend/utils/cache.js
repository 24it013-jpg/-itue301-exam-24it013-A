const NodeCache = require('node-cache');

// One shared in-memory cache instance for the whole application.
// stdTTL = default time to live in seconds (60 seconds).
const cache = new NodeCache({ stdTTL: 60, checkperiod: 120 });

// Cache key used for the hub list.
const HUBS_CACHE_KEY = 'hubs:all';

module.exports = { cache, HUBS_CACHE_KEY };
