const parcelEvents = require('../events/parcelEvents');

// Registers the "parcel-booked" listener exactly once (called from server.js).
//
// The notification work runs asynchronously so the API response is NOT blocked.
// Any error inside the listener is caught so it can never crash the server.
function registerNotificationListener() {
  parcelEvents.on('parcel-booked', (payload) => {
    (async () => {
      try {
        console.log('[NOTIFY] start');
        console.log(`[NOTIFY] Parcel ${payload.trackingId} booked for ${payload.destinationCity}`);
        console.log(`[NOTIFY] Simulating SMS to ${payload.customerEmail}`);

        // Simulate an external SMS gateway taking 2 seconds.
        await new Promise((resolve) => setTimeout(resolve, 2000));

        console.log('[NOTIFY] done');
      } catch (err) {
        // Swallow the error - a notification failure must not affect the API.
        console.error('[NOTIFY] error:', err.message);
      }
    })();
  });
}

module.exports = { registerNotificationListener };
