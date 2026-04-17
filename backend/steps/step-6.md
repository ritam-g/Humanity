# Step 6: Search Logic

## What was built
- Search service that combines embedding and Pinecone services
- Vector similarity search for research documents
- Document indexing capability
- Filtered search support
- Similar document discovery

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
│   │   └── searchService.js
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

### src/services/searchService.js
- **searchResearchDocuments**: Main search function
  - Converts query to embedding vector
  - Queries Pinecone for similar vectors
  - Returns documents with scores
  
- **indexResearchDocuments**: Indexes documents for future searches
  - Creates embeddings for all documents
  - Upserts to Pinecone index
  
- **searchWithFilters**: Search with metadata filters
  - Accepts filter object for source, type, etc.
  - Useful for narrowing results
  
- **getSimilarDocuments**: Finds documents similar to a given one

## Flow
```
[ User Query ]
   |
   ............⬇............
[ Search Service ]
   |
   ............⬇............
[ Embedding Service → Query Vector ]
   |
   ............⬇............
[ Pinecone Service → Top-K Matches ]
   |
   ............⬇............
[ Ranked Results with Scores ]
```

1. User query received by search service
2. Embedding service converts query to vector
3. Pinecone performs cosine similarity search
4. Results returned with relevance scores
5. Documents sorted by score

## Commit message
```
Implemented similarity search
```