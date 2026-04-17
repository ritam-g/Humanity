const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const queryRoutes = require('./routes/queryRoutes');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');
const logger = require('./utils/logger');

/**
 * Middleware
 */
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

/**
 * Request logging
 */
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.logResponse(req, res, duration);
  });
  next();
});

/**
 * Routes
 */
app.use('/api', queryRoutes);

app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Curalink API is running',
    timestamp: new Date().toISOString()
  });
});

/**
 * Error handling
 */
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;