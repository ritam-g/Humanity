const express = require('express');
const router = express.Router();
const { handleQuery, getQueryStatus } = require('../controllers/queryController');

/**
 * Query Routes
 * POST /api/query - Submit a new medical query
 * GET /api/query/:id - Get query status by ID
 */
router.post('/query', handleQuery);
router.get('/query/:id', getQueryStatus);

module.exports = router;