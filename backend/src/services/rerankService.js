/**
 * rerankService.js
 * Service for re-ranking search results based on relevance
 */

/**
 * rerankResults
 * Re-ranks search results based on multiple factors
 * Takes top 8-10 results and filters to top 6-8 most relevant
 * @param {Array} results - Array of search result objects
 * @param {string} originalQuery - The original user query
 * @param {number} maxResults - Maximum number of results to return
 * @returns {Array} - Re-ranked and filtered results
 */
const rerankResults = (results, originalQuery, maxResults = 8) => {
  if (!results || results.length === 0) {
    return [];
  }

  const queryTerms = originalQuery.toLowerCase().split(/\s+/);
  
  const scoredResults = results.map(result => {
    let score = result.score || 0;
    const metadata = result.metadata || {};
    const title = (metadata.title || '').toLowerCase();
    const text = (metadata.text || '').toLowerCase();
    
    const titleMatchBonus = queryTerms.filter(term => title.includes(term)).length * 0.1;
    const textMatchBonus = queryTerms.filter(term => text.includes(term)).length * 0.05;
    
    const sourcePriority = getSourcePriority(metadata.source);
    const recencyBonus = getRecencyBonus(metadata);
    
    score = score + titleMatchBonus + textMatchBonus + sourcePriority + recencyBonus;
    
    return {
      ...result,
      rerankScore: score
    };
  });
  
  const sortedResults = scoredResults.sort((a, b) => b.rerankScore - a.rerankScore);
  
  return sortedResults.slice(0, maxResults);
};

/**
 * getSourcePriority
 * Returns priority bonus based on source type
 * @param {string} source - The source of the document
 * @returns {number} - Priority score
 */
const getSourcePriority = (source) => {
  const priorities = {
    'PubMed': 0.15,
    'OpenAlex': 0.12,
    'ClinicalTrials.gov': 0.10
  };
  return priorities[source] || 0;
};

/**
 * getRecencyBonus
 * Returns bonus for recent publications
 * @param {Object} metadata - Document metadata
 * @returns {number} - Recency bonus
 */
const getRecencyBonus = (metadata) => {
  const currentYear = new Date().getFullYear();
  
  if (metadata.year) {
    const pubYear = parseInt(metadata.year);
    const yearsAgo = currentYear - pubYear;
    
    if (yearsAgo <= 1) return 0.1;
    if (yearsAgo <= 3) return 0.07;
    if (yearsAgo <= 5) return 0.04;
  }
  
  return 0;
};

/**
 * deduplicateResults
 * Removes duplicate results based on title similarity
 * @param {Array} results - Array of result objects
 * @returns {Array} - Deduplicated results
 */
const deduplicateResults = (results) => {
  const seen = new Set();
  const uniqueResults = [];
  
  for (const result of results) {
    const title = (result.metadata?.title || '').toLowerCase().trim();
    
    if (!seen.has(title)) {
      seen.add(title);
      uniqueResults.push(result);
    }
  }
  
  return uniqueResults;
};

/**
 * formatResultsForLLM
 * Formats results in a structured way for LLM consumption
 * @param {Array} results - Re-ranked results
 * @returns {Array} - Formatted document summaries
 */
const formatResultsForLLM = (results) => {
  return results.map((result, index) => ({
    rank: index + 1,
    id: result.id,
    title: result.metadata?.title || 'Untitled',
    source: result.metadata?.source || 'Unknown',
    url: result.metadata?.url || '',
    relevanceScore: result.score?.toFixed(3) || '0.000',
    rerankedScore: result.rerankScore?.toFixed(3) || '0.000',
    summary: result.metadata?.text?.slice(0, 300) || ''
  }));
};

module.exports = {
  rerankResults,
  deduplicateResults,
  formatResultsForLLM
};