const Query = require('../models/Query');
const { expandQuery, formatQueryForAPI } = require('../services/queryService');
const { processQueryPipeline } = require('../services/pipelineService');

/**
 * handleQuery
 * Main controller for processing user medical queries
 * Accepts disease and query, expands it, runs full RAG pipeline
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const handleQuery = async (req, res) => {
  try {
    const { disease, query } = req.body;

    if (!disease || !query) {
      return res.status(400).json({
        error: 'Missing required fields: disease and query are required'
      });
    }

    const newQuery = new Query({
      disease: disease,
      originalQuery: query,
      status: 'processing'
    });
    await newQuery.save();

    const pipelineResult = await processQueryPipeline(disease, query);

    await Query.findByIdAndUpdate(newQuery._id, {
      expandedQuery: pipelineResult.query.expandedQuery,
      response: pipelineResult,
      status: 'completed',
      completedAt: new Date()
    });

    res.status(200).json({
      success: true,
      message: 'Query processed successfully',
      data: pipelineResult
    });
  } catch (error) {
    console.error('Error in handleQuery:', error);
    res.status(500).json({
      error: 'Failed to process query',
      message: error.message
    });
  }
};

/**
 * getQueryStatus
 * Retrieves the status of a stored query
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getQueryStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const query = await Query.findById(id);

    if (!query) {
      return res.status(404).json({
        error: 'Query not found'
      });
    }

    res.status(200).json({
      success: true,
      data: {
        queryId: query._id,
        disease: query.disease,
        originalQuery: query.originalQuery,
        status: query.status,
        createdAt: query.createdAt,
        completedAt: query.completedAt
      }
    });
  } catch (error) {
    console.error('Error in getQueryStatus:', error);
    res.status(500).json({
      error: 'Failed to retrieve query status',
      message: error.message
    });
  }
};

/**
 * updateQueryResponse
 * Updates a query with the final response from LLM
 * @param {string} queryId - The query ID
 * @param {Object} response - The response data
 */
const updateQueryResponse = async (queryId, response) => {
  try {
    await Query.findByIdAndUpdate(queryId, {
      response: response,
      status: 'completed',
      completedAt: new Date()
    });
  } catch (error) {
    console.error('Error updating query response:', error);
  }
};

module.exports = {
  handleQuery,
  getQueryStatus,
  updateQueryResponse
};