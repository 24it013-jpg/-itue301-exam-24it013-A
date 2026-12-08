// Creates a unique tracking id that always starts with "SP".
function generateTrackingId() {
  const timePart = Date.now().toString(36).toUpperCase();
  const randomPart = Math.floor(1000 + Math.random() * 9000);
  return `SP${timePart}${randomPart}`;
}

module.exports = { generateTrackingId };
