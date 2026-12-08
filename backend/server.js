require('dotenv').config();

const path = require('path');
const express = require('express');
const cors = require('cors');

const connectDB = require('./config/db');
const routes = require('./routes');
const requestLogger = require('./middleware/requestLogger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
const { registerNotificationListener } = require('./listeners/notificationListener');

const app = express();
const PORT = process.env.PORT || 5000;

// ---- Middleware order (as required by the exam) ----
app.use(requestLogger); // 1. log every request
app.use(cors()); // 2. allow the React frontend to call this API
app.use(express.json()); // 3. parse JSON bodies

// ---- API documentation page (open in a browser: http://localhost:5000/) ----
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'api-docs.html'));
});

// ---- API routes ----
app.use('/api/v1', routes);

// ---- 404 handler ----
app.use(notFound);

// ---- Global error handler (must be last) ----
app.use(errorHandler);

// Register the parcel notification listener ONLY ONCE.
registerNotificationListener();

// Start the server only after MongoDB connects.
async function start() {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`[SERVER] SwiftParcel API running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('[SERVER] Failed to start:', err.message);
    process.exit(1);
  }
}

start();
