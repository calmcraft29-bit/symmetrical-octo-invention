const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
    });

    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.error('MongoDB connection failed, falling back to mock data mode:', error.message);
    console.log('To use MongoDB Atlas:');
    console.log('1. Add your server IP to MongoDB Atlas Network Access whitelist');
    console.log('2. Or add 0.0.0.0/0 to allow access from anywhere (for development only)');
    console.log('3. Restart the server after updating the whitelist');
    
    // Set a flag to indicate we're using mock data
    global.useMockData = true;
    return false;
  }
};

module.exports = connectDB;
