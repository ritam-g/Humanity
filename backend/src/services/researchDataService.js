const axios = require('axios');

const PUBMED_BASE_URL = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils';
const OPENALEX_BASE_URL = 'https://api.openalex.org';
const CLINICALTRIALS_BASE_URL = 'https://clinicaltrials.gov/api/v2';

/**
 * fetchPubMedArticles
 * Fetches articles from PubMed based on search terms
 * @param {string} searchTerm - The search query
 * @param {number} limit - Maximum number of results
 * @returns {Array} - Array of PubMed articles
 */
const fetchPubMedArticles = async (searchTerm, limit = 10) => {
  try {
    const searchUrl = `${PUBMED_BASE_URL}/esearch.fcgi`;
    const searchResponse = await axios.get(searchUrl, {
      params: {
        db: 'pubmed',
        term: searchTerm,
        retmax: limit,
        retmode: 'json',
        sort: 'relevance'
      }
    });

    const idList = searchResponse.data.esearchresult?.idlist || [];
    if (idList.length === 0) {
      return [];
    }

    const fetchUrl = `${PUBMED_BASE_URL}/efetch.fcgi`;
    const fetchResponse = await axios.get(fetchUrl, {
      params: {
        db: 'pubmed',
        id: idList.join(','),
        retmode: 'xml',
        rettype: 'abstract'
      }
    });

    const articles = parsePubMedXML(fetchResponse.data);
    return articles.slice(0, limit);
  } catch (error) {
    console.error('PubMed API Error:', error.message);
    return [];
  }
};

/**
 * parsePubMedXML
 * Parses PubMed XML response into structured articles
 * @param {string} xmlData - Raw XML data from PubMed
 * @returns {Array} - Parsed article objects
 */
const parsePubMedXML = (xmlData) => {
  const articles = [];
  const articleRegex = /<PubmedArticle>([\s\S]*?)<\/PubmedArticle>/g;
  let match;

  while ((match = articleRegex.exec(xmlData)) !== null) {
    const articleXml = match[1];
    
    const pmidMatch = articleXml.match(/<PMID[^>]*>([^<]+)<\/PMID>/);
    const titleMatch = articleXml.match(/<ArticleTitle>([^<]+)<\/ArticleTitle>/);
    const abstractMatch = articleXml.match(/<AbstractText[^>]*>([\s\S]*?)<\/AbstractText>/);
    const pubDateMatch = articleXml.match(/<PubDate>[\s\S]*?<Year>([^<]+)<\/Year>/);
    const journalMatch = articleXml.match(/<Journal>[\s\S]*?<Title>([^<]+)<\/Title>/);

    if (titleMatch) {
      articles.push({
        id: pmidMatch ? pmidMatch[1] : '',
        title: titleMatch[1],
        abstract: abstractMatch ? abstractMatch[1].trim() : '',
        publicationDate: pubDateMatch ? pubDateMatch[1] : '',
        journal: journalMatch ? journalMatch[1] : '',
        source: 'PubMed',
        url: pmidMatch ? `https://pubmed.ncbi.nlm.nih.gov/${pmidMatch[1]}/` : ''
      });
    }
  }

  return articles;
};

/**
 * fetchOpenAlexArticles
 * Fetches scholarly articles from OpenAlex
 * @param {string} searchTerm - The search query
 * @param {number} limit - Maximum number of results
 * @returns {Array} - Array of OpenAlex articles
 */
const fetchOpenAlexArticles = async (searchTerm, limit = 10) => {
  try {
    const url = `${OPENALEX_BASE_URL}/works`;
    const response = await axios.get(url, {
      params: {
        'filter': `title_and_abstract.search:${searchTerm}`,
        'per-page': limit,
        'sort': 'relevance_score:desc'
      }
    });

    const works = response.data.results || [];
    return works.map(work => ({
      id: work.id || '',
      title: work.title || '',
      abstract: work.abstract_inverted_index ? reconstructAbstract(work.abstract_inverted_index) : '',
      publicationDate: work.publication_date || '',
      journal: work.primary_location?.source?.display_name || '',
      doi: work.doi || '',
      source: 'OpenAlex',
      url: work.doi ? `https://doi.org/${work.doi}` : ''
    }));
  } catch (error) {
    console.error('OpenAlex API Error:', error.message);
    return [];
  }
};

/**
 * reconstructAbstract
 * Reconstructs abstract from OpenAlex inverted index
 * @param {Object} invertedIndex - The inverted index from OpenAlex
 * @returns {string} - Reconstructed abstract
 */
const reconstructAbstract = (invertedIndex) => {
  const words = Object.keys(invertedIndex);
  words.sort((a, b) => {
    const posA = invertedIndex[a][0]?.position || 0;
    const posB = invertedIndex[b][0]?.position || 0;
    return posA - posB;
  });
  return words.join(' ').slice(0, 2000);
};

/**
 * fetchClinicalTrials
 * Fetches clinical trials from ClinicalTrials.gov
 * @param {string} searchTerm - The search query
 * @param {number} limit - Maximum number of results
 * @returns {Array} - Array of clinical trials
 */
const fetchClinicalTrials = async (searchTerm, limit = 10) => {
  try {
    const url = `${CLINICALTRIALS_BASE_URL}/studies`;
    const response = await axios.get(url, {
      params: {
        'query.term': searchTerm,
        'pageSize': limit,
        'format': 'json'
      }
    });

    const studies = response.data.studies || [];
    return studies.map(study => ({
      id: study.protocolSection?.identificationModule?.nctId || '',
      title: study.protocolSection?.identificationModule?.briefTitle || '',
      summary: study.protocolSection?.descriptionModule?.briefSummary || '',
      status: study.protocolSection?.statusModule?.overallStatus || '',
      phase: study.protocolSection?.designModule?.phases?.[0] || '',
      conditions: study.protocolSection?.conditionsModule?.conditions || [],
      intervention: study.protocolSection?.armsInterventionsModule?.interventions || [],
      source: 'ClinicalTrials.gov',
      url: study.protocolSection?.identificationModule?.nctId 
        ? `https://clinicaltrials.gov/study/${study.protocolSection.identificationModule.nctId}` 
        : ''
    }));
  } catch (error) {
    console.error('ClinicalTrials API Error:', error.message);
    return [];
  }
};

/**
 * fetchAllResearchData
 * Fetches data from all three sources in parallel
 * @param {string} searchTerm - The search query
 * @param {number} limitPerSource - Limit per source
 * @returns {Object} - Combined results from all sources
 */
const fetchAllResearchData = async (searchTerm, limitPerSource = 10) => {
  const [pubmedResults, openalexResults, clinicalTrialsResults] = await Promise.all([
    fetchPubMedArticles(searchTerm, limitPerSource),
    fetchOpenAlexArticles(searchTerm, limitPerSource),
    fetchClinicalTrials(searchTerm, limitPerSource)
  ]);

  return {
    pubmed: pubmedResults,
    openalex: openalexResults,
    clinicalTrials: clinicalTrialsResults,
    totalCount: pubmedResults.length + openalexResults.length + clinicalTrialsResults.length
  };
};

module.exports = {
  fetchPubMedArticles,
  fetchOpenAlexArticles,
  fetchClinicalTrials,
  fetchAllResearchData
};