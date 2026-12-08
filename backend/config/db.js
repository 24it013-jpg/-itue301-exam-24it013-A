const mongoose = require('mongoose');

// Connect to MongoDB using the connection string from the .env file.
async function connectDB() {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    throw new Error('MONGO_URI is not set. Please create a .env file (see .env.example).');
  }

  await mongoose.connect(uri);
  console.log('[DB] MongoDB connected');
}

module.exports = connectDB;
