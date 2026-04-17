const OpenAI = require('openai');

let openaiClient = null;

/**
 * initializeLLM
 * Initializes OpenAI client with API key
 * @returns {Object} - OpenAI client instance
 */
const initializeLLM = () => {
  if (!openaiClient) {
    openaiClient = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });
  }
  return openaiClient;
};

/**
 * generateResponse
 * Generates structured response from LLM based on context
 * @param {string} userQuery - Original user query
 * @param {Array} contextDocuments - Array of relevant documents
 * @param {string} disease - The disease/topic
 * @returns {Promise<Object>} - Generated response object
 */
const generateResponse = async (userQuery, contextDocuments, disease) => {
  try {
    const client = initializeLLM();
    
    const context = formatContext(contextDocuments);
    const systemPrompt = buildSystemPrompt(disease);
    
    const response = await client.chat.completions.create({
      model: 'gpt-4',
      messages: [
        { role: 'system', content: systemPrompt },
        { 
          role: 'user', 
          content: `Question: ${userQuery}\n\nContext:\n${context}` 
        }
      ],
      temperature: 0.7,
      max_tokens: 2000
    });

    const content = response.choices[0]?.message?.content || '';
    const parsedResponse = parseLLMResponse(content, contextDocuments);
    
    return parsedResponse;
  } catch (error) {
    console.error('Error generating LLM response:', error.message);
    throw error;
  }
};

/**
 * formatContext
 * Formats documents into context string for LLM
 * @param {Array} documents - Array of document objects
 * @returns {string} - Formatted context string
 */
const formatContext = (documents) => {
  return documents.map((doc, index) => {
    return (`
---
Source ${index + 1}: ${doc.title}
Type: ${doc.source}
URL: ${doc.url}
Summary: ${doc.summary || doc.text?.slice(0, 500) || 'No summary available'}
---
`).join('\n');
  });
};

/**
 * buildSystemPrompt
 * Builds the system prompt for the LLM
 * @param {string} disease - The disease/topic being queried
 * @returns {string} - System prompt
 */
const buildSystemPrompt = (disease) => {
  return `You are Curalink, an AI Medical Research Assistant. Your role is to provide accurate, evidence-based medical information by analyzing research from PubMed, OpenAlex, and ClinicalTrials.gov.

Guidelines:
1. Only use information from the provided context documents
2. Always cite sources with their URLs
3. Be precise and evidence-based
4. If information is uncertain, state so clearly
5. Format your response in clear sections
6. Include relevant statistics or study findings when available
7. Keep explanations accessible for patients and caregivers

Current topic: ${disease}

Response Format:
- Summary (2-3 sentences)
- Key Findings (bullet points)
- Sources with links
- Additional Resources (if applicable)`;
};

/**
 * parseLLMResponse
 * Parses and structures the LLM response
 * @param {string} content - Raw LLM response
 * @param {Array} sources - Original source documents
 * @returns {Object} - Structured response
 */
const parseLLMResponse = (content, sources) => {
  const sections = content.split(/\n(?=#|\n)/);
  
  let summary = '';
  let findings = [];
  let recommendations = '';
  
  sections.forEach(section => {
    if (section.toLowerCase().includes('summary')) {
      summary = section.replace(/^#?\s*summary[:\s]*/i, '').trim();
    } else if (section.toLowerCase().includes('finding') || section.toLowerCase().includes('key')) {
      const bulletPoints = section.match(/[-•*]\s*(.+)/g) || [];
      findings = bulletPoints.map(p => p.replace(/^[-•*]\s*/, '').trim());
    } else if (section.toLowerCase().includes('recommend') || section.toLowerCase().includes('resource')) {
      recommendations = section.replace(/^#?\s*(recommendation|resource)[:\s]*/i, '').trim();
    }
  });

  return {
    answer: content,
    summary: summary || content.slice(0, 200),
    keyFindings: findings.length > 0 ? findings : [content.slice(0, 300)],
    sources: sources.map(s => ({
      title: s.title,
      url: s.url,
      source: s.source
    })),
    recommendations: recommendations || 'Consult with healthcare professionals for personalized advice.',
    metadata: {
      model: 'gpt-4',
      sourcesCount: sources.length,
      generatedAt: new Date().toISOString()
    }
  };
};

/**
 * generateFollowUpQuestions
 * Generates follow-up questions based on the response
 * @param {string} response - The generated response
 * @returns {Promise<Array>} - Array of follow-up questions
 */
const generateFollowUpQuestions = async (response) => {
  try {
    const client = initializeLLM();
    
    const prompt = `Based on this medical research response, suggest 3-5 follow-up questions a patient might ask. Keep questions simple and practical.

Response: ${response.slice(0, 1000)}`;

    const result = await client.chat.completions.create({
      model: 'gpt-4',
      messages: [
        { role: 'system', content: 'You suggest medical follow-up questions.' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.8,
      max_tokens: 300
    });

    const questions = result.choices[0]?.message?.content
      .split('\n')
      .filter(q => q.trim().length > 0)
      .map(q => q.replace(/^[\d.)\-•*]\s*/, '')) || [];

    return questions;
  } catch (error) {
    console.error('Error generating follow-up questions:', error.message);
    return [];
  }
};

module.exports = {
  generateResponse,
  generateFollowUpQuestions
};