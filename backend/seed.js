require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Hub = require('./models/Hub');

// At least three hubs are inserted, one of them inactive.
const hubs = [
  { name: 'Ahmedabad Central Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
  { name: 'Surat City Hub', city: 'Surat', pincode: '395003', isOperational: true },
  { name: 'Vadodara Old Hub', city: 'Vadodara', pincode: '390001', isOperational: false }
];

async function seed() {
  try {
    await connectDB();

    // Clear existing hubs so seeding is repeatable.
    await Hub.deleteMany({});

    const inserted = await Hub.insertMany(hubs);

    console.log(`[SEED] Inserted ${inserted.length} hubs:`);
    inserted.forEach((hub) => {
      console.log(` - ${hub.name} | ${hub.city} | operational: ${hub.isOperational} | _id: ${hub._id}`);
    });
  } catch (err) {
    console.error('[SEED] Failed:', err.message);
  } finally {
    await mongoose.connection.close();
    console.log('[SEED] Connection closed');
  }
}

seed();
