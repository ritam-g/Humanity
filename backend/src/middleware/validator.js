/**
 * validator.js
 * Request validation middleware
 */

/**
 * validateQueryRequest
 * Validates the query request body
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
const validateQueryRequest = (req, res, next) => {
  const { disease, query } = req.body;
  const errors = [];

  if (!disease || typeof disease !== 'string') {
    errors.push('disease is required and must be a string');
  }

  if (!query || typeof query !== 'string') {
    errors.push('query is required and must be a string');
  }

  if (disease && disease.length > 100) {
    errors.push('disease must be less than 100 characters');
  }

  if (query && query.length > 1000) {
    errors.push('query must be less than 1000 characters');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      error: 'Validation Error',
      messages: errors
    });
  }

  next();
};

/**
 * validateSearchParams
 * Validates search query parameters
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
const validateSearchParams = (req, res, next) => {
  const { disease, query } = req.query;
  const errors = [];

  if (!disease) {
    errors.push('disease parameter is required');
  }

  if (!query) {
    errors.push('query parameter is required');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      error: 'Validation Error',
      messages: errors
    });
  }

  next();
};

/**
 * validateObjectId
 * Validates MongoDB ObjectId format
 * @param {string} id - The ID to validate
 * @returns {boolean} - True if valid
 */
const validateObjectId = (id) => {
  const ObjectIdRegex = /^[a-fA-F0-9]{24}$/;
  return ObjectIdRegex.test(id);
};

/**
 * validateObjectIdParam
 * Middleware to validate ID parameter
 * @param {string} paramName - Name of the parameter to validate
 */
const validateObjectIdParam = (paramName) => {
  return (req, res, next) => {
    const id = req.params[paramName];
    
    if (!id || !validateObjectId(id)) {
      return res.status(400).json({
        error: 'Validation Error',
        message: `Invalid ${paramName} format`
      });
    }
    
    next();
  };
};

module.exports = {
  validateQueryRequest,
  validateSearchParams,
  validateObjectId,
  validateObjectIdParam
};