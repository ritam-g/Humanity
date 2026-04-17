# Step 7: Re-ranking

## What was built
- Re-ranking service for filtering and scoring search results
- Multi-factor scoring including title matches, source priority, recency
- Deduplication based on title similarity
- Results formatting for LLM consumption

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
│   │   └── rerankService.js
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

### src/services/rerankService.js
- **rerankResults**: Main re-ranking function
  - Takes initial results and original query
  - Adds bonuses for title matches, source priority, recency
  - Sorts by composite score and returns top 6-8
  
- **getSourcePriority**: Gives priority to authoritative sources
  - PubMed: 0.15, OpenAlex: 0.12, ClinicalTrials: 0.10
  
- **getRecencyBonus**: Boosts recent publications
  - Within 1 year: +0.10, 1-3 years: +0.07, 3-5 years: +0.04
  
- **deduplicateResults**: Removes duplicate titles
  
- **formatResultsForLLM**: Formats for LLM with rankings and summaries

## Flow
```
[ Pinecone Results (10-15) ]
   |
   ............⬇............
[ Re-rank Service ]
   |
   +---+----------------+----------------+
   |   |                |                |
   v   v                v                v
[ Title ]          [ Source ]      [ Recency ]
   |                |                |
   +---+----------------+----------------+
   |
   ............⬇............
[ Composite Score ]
   |
   ............⬇............
[ Top 6-8 Results ]
```

1. Raw results from Pinecone (10-15 documents)
2. Each result gets composite score
3. Title keyword matches add bonus
4. Authoritative sources prioritized
5. Recent publications ranked higher
6. Duplicates removed
7. Top 6-8 returned for LLM

## Commit message
```
Added ranking logic
```