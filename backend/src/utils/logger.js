/**
 * logger.js
 * Application logging utility
 */

const LOG_LEVELS = {
  ERROR: 'ERROR',
  WARN: 'WARN',
  INFO: 'INFO',
  DEBUG: 'DEBUG'
};

const isDevelopment = process.env.NODE_ENV !== 'production';

/**
 * log
 * Logs message with timestamp and level
 * @param {string} level - Log level
 * @param {string} message - Log message
 * @param {Object} meta - Additional metadata
 */
const log = (level, message, meta = {}) => {
  const timestamp = new Date().toISOString();
  const logEntry = {
    timestamp,
    level,
    message,
    ...meta
  };

  if (isDevelopment) {
    console.log(JSON.stringify(logEntry));
  } else {
    if (level === LOG_LEVELS.ERROR) {
      console.error(JSON.stringify(logEntry));
    } else if (level === LOG_LEVELS.WARN) {
      console.warn(JSON.stringify(logEntry));
    } else {
      console.log(JSON.stringify(logEntry));
    }
  }
};

const logger = {
  error: (message, meta) => log(LOG_LEVELS.ERROR, message, meta),
  warn: (message, meta) => log(LOG_LEVELS.WARN, message, meta),
  info: (message, meta) => log(LOG_LEVELS.INFO, message, meta),
  debug: (message, meta) => {
    if (isDevelopment) {
      log(LOG_LEVELS.DEBUG, message, meta);
    }
  },

  logRequest: (req) => {
    logger.info('Incoming Request', {
      method: req.method,
      path: req.path,
      query: req.query,
      ip: req.ip
    });
  },

  logResponse: (req, res, duration) => {
    logger.info('Request Completed', {
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      duration: `${duration}ms`
    });
  }
};

module.exports = logger;