const mongoose = require('mongoose');

/**
 * Query Schema
 * Stores user medical research queries
 */
const QuerySchema = new mongoose.Schema({
  disease: {
    type: String,
    required: true,
    trim: true
  },
  originalQuery: {
    type: String,
    required: true
  },
  expandedQuery: {
    type: String
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed'],
    default: 'pending'
  },
  response: {
    type: mongoose.Schema.Types.Mixed
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  completedAt: {
    type: Date
  }
});

module.exports = mongoose.model('Query', QuerySchema);