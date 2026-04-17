/**
 * queryService.js
 * Service for handling query expansion and processing
 */

/**
 * expandQuery
 * Expands a medical query with related terms for better search results
 * @param {string} disease - The disease or condition name
 * @param {string} userQuery - The original user query
 * @returns {Object} - Expanded query object with keywords and terms
 */
const expandQuery = (disease, userQuery) => {
  const medicalTerms = {
    'diabetes': ['type 2 diabetes', 'blood sugar', 'insulin resistance', 'hyperglycemia', 'HbA1c'],
    'cancer': ['oncology', 'malignancy', 'tumor', 'carcinoma', 'chemotherapy'],
    'heart disease': ['cardiovascular', 'coronary artery', 'myocardial infarction', 'cardiac', 'atherosclerosis'],
    'alzheimer': ['dementia', 'cognitive decline', 'neurodegenerative', 'amyloid', 'tau'],
    'parkinson': ['neurodegenerative', 'dopamine', 'movement disorder', 'tremor'],
    'asthma': ['bronchial', 'respiratory', 'airway inflammation', 'bronchospasm'],
    'hypertension': ['high blood pressure', 'blood pressure', 'hypertensive', 'cardiovascular'],
    'depression': ['mental health', 'mood disorder', 'psychiatric', 'anxiety', 'serotonin'],
    'arthritis': ['joint inflammation', 'rheumatoid', 'osteoarthritis', 'autoimmune'],
    'copd': ['chronic obstructive pulmonary', 'emphysema', 'bronchitis', 'respiratory']
  };

  const lowerDisease = disease.toLowerCase();
  const relatedTerms = medicalTerms[lowerDisease] || [];
  
  const expandedTerms = [
    disease,
    ...relatedTerms,
    userQuery
  ].filter(term => term && term.trim());

  const expandedQuery = expandedTerms.join(' OR ');

  return {
    originalQuery: userQuery,
    disease: disease,
    expandedQuery: expandedQuery,
    keywords: expandedTerms,
    searchTerms: relatedTerms
  };
};

/**
 * formatQueryForAPI
 * Formats the query object for external API calls
 * @param {Object} queryObj - The expanded query object
 * @returns {Object} - Formatted query for API
 */
const formatQueryForAPI = (queryObj) => {
  return {
    query: queryObj.expandedQuery,
    disease: queryObj.disease,
    keywords: queryObj.keywords,
    filters: {
      dateRange: 'last_5_years',
      language: 'en'
    }
  };
};

module.exports = {
  expandQuery,
  formatQueryForAPI
};