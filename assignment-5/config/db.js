'use strict';

const mongoose = require('mongoose');

const DEFAULT_MONGODB_URI = 'mongodb://127.0.0.1:27017/assignment5_students';

async function connectToDatabase() {
  const uri = process.env.MONGODB_URI || DEFAULT_MONGODB_URI;

  try {
    await mongoose.connect(uri);
    console.log(`Connected to MongoDB database "${mongoose.connection.name}".`);
  } catch (error) {
    console.error(`MongoDB connection failed (${error.name}): ${error.message}`);
    throw error;
  }
}

module.exports = connectToDatabase;
