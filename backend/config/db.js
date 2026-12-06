const mongoose = require('mongoose');

async function connectDB() {
  await mongoose.connect(process.env.MONGODB_URI, {
    dbName: 'webscraper', serverSelectionTimeoutMS: 10000
  });
  console.log('MongoDB connected: ' + mongoose.connection.name);
}
module.exports = connectDB;
