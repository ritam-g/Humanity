const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const queryRoutes = require('./routes/queryRoutes');

/**
 * Middleware
 */
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/**
 * Routes
 */
app.use('/api', queryRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Curalink API is running' });
});

/**
 * Error handling middleware
 */
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

module.exports = app;