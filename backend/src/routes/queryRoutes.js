const express = require('express');
const router = express.Router();
const { handleQuery, getQueryStatus } = require('../controllers/queryController');
const { searchOnlyPipeline, fetchOnlyPipeline } = require('../services/pipelineService');

/**
 * Query Routes
 * POST /api/query - Submit a new medical query (full pipeline)
 * GET /api/query/:id - Get query status by ID
 * GET /api/debug/search - Debug: search only (no LLM)
 * GET /api/debug/fetch - Debug: fetch data only
 */
router.post('/query', handleQuery);
router.get('/query/:id', getQueryStatus);

router.get('/debug/search', async (req, res) => {
  try {
    const { disease, query } = req.query;
    if (!disease || !query) {
      return res.status(400).json({ error: 'disease and query required' });
    }
    const result = await searchOnlyPipeline(disease, query);
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/debug/fetch', async (req, res) => {
  try {
    const { disease, query } = req.query;
    if (!disease || !query) {
      return res.status(400).json({ error: 'disease and query required' });
    }
    const result = await fetchOnlyPipeline(disease, query);
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;