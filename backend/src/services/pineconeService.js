const { Pinecone } = require('@pinecone-database/pinecone');

let pineconeClient = null;
let index = null;

/**
 * initializePinecone
 * Initializes Pinecone client and gets the index
 * @returns {Promise<Object>} - The Pinecone index
 */
const initializePinecone = async () => {
  if (!pineconeClient) {
    pineconeClient = new Pinecone({
      apiKey: process.env.PINECONE_API_KEY
    });
  }

  if (!index) {
    index = pineconeClient.Index(process.env.PINECONE_INDEX_NAME);
  }

  return index;
};

/**
 * upsertVectors
 * Inserts or updates vectors in Pinecone index
 * @param {Array} vectors - Array of vector objects with id, values, metadata
 * @returns {Promise<Object>} - Upsert result
 */
const upsertVectors = async (vectors) => {
  try {
    const pineconeIndex = await initializePinecone();
    
    const vectorsWithIds = vectors.map((v, i) => ({
      id: v.id || `vector_${Date.now()}_${i}`,
      values: v.values,
      metadata: v.metadata || {}
    }));

    const result = await pineconeIndex.upsert({
      vectors: vectorsWithIds
    });

    return result;
  } catch (error) {
    console.error('Error upserting vectors:', error.message);
    throw error;
  }
};

/**
 * queryVectors
 * Queries Pinecone index for similar vectors
 * @param {Array} queryVector - The query embedding vector
 * @param {number} topK - Number of results to return
 * @param {Object} filter - Optional metadata filter
 * @returns {Promise<Array>} - Array of matching documents
 */
const queryVectors = async (queryVector, topK = 10, filter = null) => {
  try {
    const pineconeIndex = await initializePinecone();

    const queryRequest = {
      vector: queryVector,
      topK: topK,
      includeMetadata: true,
      includeValues: false
    };

    if (filter) {
      queryRequest.filter = filter;
    }

    const result = await pineconeIndex.query(queryRequest);
    
    return result.matches || [];
  } catch (error) {
    console.error('Error querying Pinecone:', error.message);
    throw error;
  }
};

/**
 * deleteVectors
 * Deletes vectors from Pinecone index by ID
 * @param {Array<string>} ids - Array of vector IDs to delete
 * @returns {Promise<Object>} - Delete result
 */
const deleteVectors = async (ids) => {
  try {
    const pineconeIndex = await initializePinecone();
    const result = await pineconeIndex.deleteMany(ids);
    return result;
  } catch (error) {
    console.error('Error deleting vectors:', error.message);
    throw error;
  }
};

/**
 * createIndex
 * Creates a new Pinecone index (if needed)
 * @param {string} indexName - Name for the index
 * @param {number} dimension - Vector dimension (384 for all-MiniLM-L6-v2)
 * @returns {Promise<Object>} - Create result
 */
const createIndex = async (indexName, dimension = 384) => {
  try {
    if (!pineconeClient) {
      pineconeClient = new Pinecone({
        apiKey: process.env.PINECONE_API_KEY
      });
    }

    const result = await pineconeClient.createIndex({
      name: indexName,
      dimension: dimension,
      metric: 'cosine',
      spec: {
        serverless: {
          cloud: 'aws',
          region: 'us-east-1'
        }
      }
    });

    return result;
  } catch (error) {
    console.error('Error creating index:', error.message);
    throw error;
  }
};

/**
 * listIndexes
 * Lists all available Pinecone indexes
 * @returns {Promise<Array>} - Array of index descriptions
 */
const listIndexes = async () => {
  try {
    if (!pineconeClient) {
      pineconeClient = new Pinecone({
        apiKey: process.env.PINECONE_API_KEY
      });
    }

    const result = await pineconeClient.listIndexes();
    return result;
  } catch (error) {
    console.error('Error listing indexes:', error.message);
    throw error;
  }
};

module.exports = {
  initializePinecone,
  upsertVectors,
  queryVectors,
  deleteVectors,
  createIndex,
  listIndexes
};