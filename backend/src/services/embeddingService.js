const { pipeline } = require('@xenova/transformers');

let embeddingModel = null;

/**
 * getEmbeddingModel
 * Initializes and returns the embedding model
 * @returns {Promise<Object>} - The embedding pipeline
 */
const getEmbeddingModel = async () => {
  if (!embeddingModel) {
    embeddingModel = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
  }
  return embeddingModel;
};

/**
 * generateEmbedding
 * Generates embedding vector for a text string
 * @param {string} text - The text to embed
 * @returns {Array} - Array of floating point numbers representing the embedding
 */
const generateEmbedding = async (text) => {
  try {
    const model = await getEmbeddingModel();
    
    const result = await model(text, {
      pooling: 'mean',
      normalize: true
    });
    
    return Array.from(result.data);
  } catch (error) {
    console.error('Error generating embedding:', error.message);
    throw error;
  }
};

/**
 * generateEmbeddingsBatch
 * Generates embeddings for multiple texts in batch
 * @param {Array<string>} texts - Array of text strings
 * @returns {Array<Array<number>>} - Array of embedding vectors
 */
const generateEmbeddingsBatch = async (texts) => {
  try {
    const model = await getEmbeddingModel();
    const embeddings = [];
    
    for (const text of texts) {
      const result = await model(text, {
        pooling: 'mean',
        normalize: true
      });
      embeddings.push(Array.from(result.data));
    }
    
    return embeddings;
  } catch (error) {
    console.error('Error generating batch embeddings:', error.message);
    throw error;
  }
};

/**
 * createDocumentEmbedding
 * Creates a structured embedding object for a research document
 * @param {Object} document - The document object
 * @returns {Object} - Document with embedding
 */
const createDocumentEmbedding = async (document) => {
  const textToEmbed = `${document.title} ${document.abstract || document.summary || ''}`.slice(0, 512);
  const embedding = await generateEmbedding(textToEmbed);
  
  return {
    id: document.id || `doc_${Date.now()}`,
    values: embedding,
    metadata: {
      title: document.title,
      source: document.source,
      url: document.url || '',
      type: document.source,
      text: textToEmbed
    }
  };
};

/**
 * createQueryEmbedding
 * Creates embedding for a search query
 * @param {string} query - The search query
 * @returns {Array} - Query embedding vector
 */
const createQueryEmbedding = async (query) => {
  return await generateEmbedding(query);
};

module.exports = {
  generateEmbedding,
  generateEmbeddingsBatch,
  createDocumentEmbedding,
  createQueryEmbedding
};