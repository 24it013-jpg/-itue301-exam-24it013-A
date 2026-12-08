const EventEmitter = require('events');

// Custom event emitter for parcel-related events.
class ParcelEventEmitter extends EventEmitter {}

// One shared instance is exported so the whole app uses the same emitter.
const parcelEvents = new ParcelEventEmitter();
parcelEvents.setMaxListeners(20);

module.exports = parcelEvents;
