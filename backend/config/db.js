// backend/config/db.js

const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI); 
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`); // SUCCESS MESSAGE
  } catch (error) {
    console.error(`❌ Error Connecting to DB: ${error.message}`); // ERROR MESSAGE
    process.exit(1); 
  }
};

module.exports = connectDB;