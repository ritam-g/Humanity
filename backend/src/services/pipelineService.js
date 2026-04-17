const { expandQuery } = require('./queryService');
const { fetchAllResearchData } = require('./researchDataService');
const { indexResearchDocuments, searchResearchDocuments } = require('./searchService');
const { rerankResults, formatResultsForLLM, deduplicateResults } = require('./rerankService');
const { generateResponse } = require('./llmService');

/**
 * processQueryPipeline
 * Executes the full RAG pipeline: query expansion → data fetch → search → rerank → LLM
 * @param {string} disease - The disease/condition
 * @param {string} userQuery - The user's question
 * @returns {Promise<Object>} - Final structured response
 */
const processQueryPipeline = async (disease, userQuery) => {
  try {
    const expandedQueryObj = expandQuery(disease, userQuery);
    const searchTerm = expandedQueryObj.expandedQuery;
    
    let allDocuments = [];
    
    const researchData = await fetchAllResearchData(searchTerm, 10);
    
    const pubmedDocs = researchData.pubmed.map(doc => ({
      ...doc,
      type: 'article'
    }));
    const openalexDocs = researchData.openalex.map(doc => ({
      ...doc,
      type: 'paper'
    }));
    const trialDocs = researchData.clinicalTrials.map(doc => ({
      ...doc,
      type: 'trial'
    }));
    
    allDocuments = [...pubmedDocs, ...openalexDocs, ...trialDocs];
    
    if (allDocuments.length > 0) {
      try {
        await indexResearchDocuments(allDocuments);
      } catch (indexError) {
        console.warn('Indexing failed, continuing with search:', indexError.message);
      }
    }
    
    const searchResults = await searchResearchDocuments(searchTerm, 15);
    
    const uniqueResults = deduplicateResults(searchResults);
    
    const rerankedResults = rerankResults(uniqueResults, userQuery, 8);
    
    const formattedContext = formatResultsForLLM(rerankedResults);
    
    const llmResponse = await generateResponse(userQuery, formattedContext, disease);
    
    return {
      query: {
        disease: disease,
        originalQuery: userQuery,
        expandedQuery: searchTerm,
        keywords: expandedQueryObj.keywords
      },
      results: {
        totalFound: allDocuments.length,
        returned: rerankedResults.length,
        documents: formattedContext
      },
      response: llmResponse,
      pipeline: {
        steps: [
          'Query Expansion',
          'Data Fetching (PubMed, OpenAlex, ClinicalTrials)',
          'Vector Indexing',
          'Similarity Search',
          'Re-ranking',
          'LLM Generation'
        ],
        executedAt: new Date().toISOString()
      }
    };
  } catch (error) {
    console.error('Error in pipeline:', error.message);
    throw error;
  }
};

/**
 * searchOnlyPipeline
 * Performs search without LLM generation (for testing/debugging)
 * @param {string} disease - The disease/condition
 * @param {string} userQuery - The user's question
 * @returns {Promise<Object>} - Search results
 */
const searchOnlyPipeline = async (disease, userQuery) => {
  try {
    const expandedQueryObj = expandQuery(disease, userQuery);
    const searchTerm = expandedQueryObj.expandedQuery;
    
    const searchResults = await searchResearchDocuments(searchTerm, 10);
    const rerankedResults = rerankResults(searchResults, userQuery, 8);
    
    return {
      query: expandedQueryObj,
      results: rerankedResults,
      count: rerankedResults.length
    };
  } catch (error) {
    console.error('Error in search pipeline:', error.message);
    throw error;
  }
};

/**
 * fetchOnlyPipeline
 * Fetches data from sources without search (for testing/debugging)
 * @param {string} disease - The disease/condition
 * @param {string} userQuery - The user's question
 * @returns {Promise<Object>} - Raw research data
 */
const fetchOnlyPipeline = async (disease, userQuery) => {
  try {
    const expandedQueryObj = expandQuery(disease, userQuery);
    const searchTerm = expandedQueryObj.expandedQuery;
    
    const researchData = await fetchAllResearchData(searchTerm, 10);
    
    return {
      query: expandedQueryObj,
      data: researchData
    };
  } catch (error) {
    console.error('Error in fetch pipeline:', error.message);
    throw error;
  }
};

module.exports = {
  processQueryPipeline,
  searchOnlyPipeline,
  fetchOnlyPipeline
};