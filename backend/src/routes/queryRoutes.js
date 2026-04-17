const express = require('express');
const router = express.Router();
const { handleQuery, getQueryStatus } = require('../controllers/queryController');
const { searchOnlyPipeline, fetchOnlyPipeline } = require('../services/pipelineService');
const { validateQueryRequest, validateSearchParams, validateObjectIdParam } = require('../middleware/validator');

/**
 * Query Routes
 * POST /api/query - Submit a new medical query (full pipeline)
 * GET /api/query/:id - Get query status by ID
 * GET /api/debug/search - Debug: search only (no LLM)
 * GET /api/debug/fetch - Debug: fetch data only
 */
router.post('/query', validateQueryRequest, handleQuery);
router.get('/query/:id', validateObjectIdParam('id'), getQueryStatus);

router.get('/debug/search', validateSearchParams, async (req, res, next) => {
  try {
    const { disease, query } = req.query;
    const result = await searchOnlyPipeline(disease, query);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

router.get('/debug/fetch', validateSearchParams, async (req, res, next) => {
  try {
    const { disease, query } = req.query;
    const result = await fetchOnlyPipeline(disease, query);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

module.exports = router;