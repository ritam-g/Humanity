const { createQueryEmbedding } = require('./embeddingService');
const { queryVectors, upsertVectors } = require('./pineconeService');
const { createDocumentEmbedding } = require('./embeddingService');

/**
 * searchResearchDocuments
 * Performs vector similarity search on research documents
 * @param {string} searchQuery - The user's search query
 * @param {number} topK - Number of results to return
 * @returns {Promise<Array>} - Array of matching documents
 */
const searchResearchDocuments = async (searchQuery, topK = 10) => {
  try {
    const queryVector = await createQueryEmbedding(searchQuery);
    const results = await queryVectors(queryVector, topK);
    
    const documents = results.map(match => ({
      id: match.id,
      score: match.score,
      metadata: match.metadata
    }));
    
    return documents;
  } catch (error) {
    console.error('Error in searchResearchDocuments:', error.message);
    throw error;
  }
};

/**
 * indexResearchDocuments
 * Indexes research documents into Pinecone for searching
 * @param {Array} documents - Array of document objects
 * @returns {Promise<Object>} - Indexing result
 */
const indexResearchDocuments = async (documents) => {
  try {
    const vectors = await Promise.all(
      documents.map(doc => createDocumentEmbedding(doc))
    );
    
    const result = await upsertVectors(vectors);
    return result;
  } catch (error) {
    console.error('Error indexing documents:', error.message);
    throw error;
  }
};

/**
 * searchWithFilters
 * Performs search with metadata filters
 * @param {string} searchQuery - The search query
 * @param {Object} filters - Metadata filters (source, type, etc.)
 * @param {number} topK - Number of results
 * @returns {Promise<Array>} - Filtered search results
 */
const searchWithFilters = async (searchQuery, filters, topK = 10) => {
  try {
    const queryVector = await createQueryEmbedding(searchQuery);
    const results = await queryVectors(queryVector, topK, filters);
    
    return results.map(match => ({
      id: match.id,
      score: match.score,
      metadata: match.metadata
    }));
  } catch (error) {
    console.error('Error in filtered search:', error.message);
    throw error;
  }
};

/**
 * getSimilarDocuments
 * Finds similar documents to a given document
 * @param {string} documentId - The document ID to compare
 * @param {number} topK - Number of similar docs to return
 * @returns {Promise<Array>} - Similar documents
 */
const getSimilarDocuments = async (documentId, topK = 5) => {
  try {
    const results = await queryVectors(null, topK, { id: documentId });
    return results;
  } catch (error) {
    console.error('Error finding similar documents:', error.message);
    throw error;
  }
};

module.exports = {
  searchResearchDocuments,
  indexResearchDocuments,
  searchWithFilters,
  getSimilarDocuments
};