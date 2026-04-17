const app = require('./src/app');
const connectDB = require('./src/config/db');
require('dotenv').config();

/**
 * Main server entry point
 * Connects to database and starts Express server
 */
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();