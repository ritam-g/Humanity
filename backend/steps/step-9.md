# Step 9: Final Pipeline

## What was built
- Pipeline service that orchestrates the complete RAG workflow
- Full integration with all services: query expansion, data fetching, embeddings, Pinecone, re-ranking, LLM
- Debug endpoints for testing individual components
- Updated query controller to use full pipeline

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
│   │   ├── llmService.js
│   │   └── pipelineService.js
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

## Files created/updated

### src/services/pipelineService.js
- **processQueryPipeline**: Main orchestrator function
  1. Expands query with medical terms
  2. Fetches data from all 3 sources (PubMed, OpenAlex, ClinicalTrials)
  3. Indexes documents in Pinecone
  4. Performs vector similarity search
  5. Re-ranks results to top 6-8
  6. Generates LLM response
  7. Returns structured response with metadata

- **searchOnlyPipeline**: Debug endpoint - search without LLM
- **fetchOnlyPipeline**: Debug endpoint - fetch data without search

### src/controllers/queryController.js (updated)
- handleQuery now runs full pipeline and stores result in MongoDB

### src/routes/queryRoutes.js (updated)
- Added debug endpoints:
  - GET /api/debug/search?disease=X&query=Y
  - GET /api/debug/fetch?disease=X&query=Y

## Flow
```
[ User Query ]
   |
   ............⬇............
[ Query Expansion ]
   |
   ............⬇............
[ Data Fetching ]
   |                    |                |
   v                    v                v
[ PubMed ]        [ OpenAlex ]    [ ClinicalTrials ]
   |                    |                |
   +--------------------+----------------+
   |
   ............⬇............
[ Vector Indexing ]
   |
   ............⬇............
[ Similarity Search ]
   |
   ............⬇............
[ Re-ranking ]
   |
   ............⬇............
[ LLM Generation ]
   |
   ............⬇............
[ Structured Response ]
```

## Commit message
```
Completed RAG pipeline
```