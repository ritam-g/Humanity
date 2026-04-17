# Step 8: LLM Integration

## What was built
- LLM service using OpenAI GPT-4
- Structured response generation from research context
- System prompt for medical research assistant role
- Response parsing and formatting
- Follow-up question generation

## Folder structure
```
backend/
├── src/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   └── queryController.js
│   ├── services/
│   │   ├── queryService.js
│   │   ├── researchDataService.js
│   │   ├── embeddingService.js
│   │   ├── pineconeService.js
│   │   ├── searchService.js
│   │   ├── rerankService.js
│   │   └── llmService.js
│   ├── routes/
│   │   └── queryRoutes.js
│   ├── models/
│   │   └── Query.js
│   ├── utils/
│   ├── middleware/
│   └── app.js
├── steps/
├── server.js
├── package.json
└── .env
```

## Files created

### src/services/llmService.js
- **initializeLLM**: Creates OpenAI client singleton with API key
  
- **generateResponse**: Main function to generate LLM response
  - Formats context from documents
  - Builds system prompt with disease topic
  - Calls GPT-4 with formatted messages
  - Parses and structures the response
  
- **formatContext**: Formats documents into readable context string
  - Includes title, source, URL, summary for each doc
  
- **buildSystemPrompt**: Creates instructions for medical assistant
  - Guidelines for evidence-based responses
  - Formatting instructions
  
- **parseLLMResponse**: Structures raw LLM output
  - Extracts summary, key findings, recommendations
  - Maps source URLs
  
- **generateFollowUpQuestions**: Generates follow-up questions based on response

## Flow
```
[ User Query + Context Docs ]
   |
   ............⬇............
[ LLM Service ]
   |
   +---+----------------+
   |   |                |
   v   v                v
[ Format Context ]  [ System Prompt ]
   |                |
   +---+----------------+
   |
   ............⬇............
[ GPT-4 API Call ]
   |
   ............⬇............
[ Parse Response ]
   |
   ............⬇............
[ Structured Output ]
```

1. Query and context documents sent to LLM
2. Context formatted with document summaries
3. System prompt provides medical assistant guidelines
4. GPT-4 generates response
5. Response parsed into structured format
6. Sources and metadata attached

## Commit message
```
Integrated LLM
```