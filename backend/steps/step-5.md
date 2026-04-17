# Step 5: Pinecone Integration

## What was built
- Pinecone service for vector database operations
- Index initialization and management
- Vector upsert, query, and delete operations
- Support for metadata filtering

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
│   │   └── pineconeService.js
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

### src/services/pineconeService.js
- **initializePinecone**: Initializes Pinecone client with API key
  - Singleton pattern to avoid multiple connections
  - Gets the index specified in environment variables
  
- **upsertVectors**: Inserts vectors into Pinecone index
  - Accepts array of vectors with id, values, metadata
  - Returns upsert result with success count
  
- **queryVectors**: Performs similarity search
  - Takes query vector, topK, and optional filter
  - Returns matching documents with metadata
  
- **deleteVectors**: Removes vectors by IDs
  
- **createIndex**: Creates new serverless Pinecone index
  - Uses cosine similarity metric
  - Default dimension 384 (all-MiniLM-L6-v2)
  
- **listIndexes**: Lists all available indexes

## Flow
```
[ Embedding Vectors ]
   |
   ............⬇............
[ Pinecone Client ]
   |
   ............⬇............
[ Upsert to Index ]
   |
   ............⬇............
[ Indexed & Ready for Search ]
```

```
[ Query Vector ]
   |
   ............⬇............
[ Pinecone Index.query() ]
   |
   ............⬇............
[ Top-K Similar Matches ]
```

1. Client initialized with API key from env
2. Index fetched by name from environment
3. Vectors upserted with metadata for retrieval
4. Similarity search returns ranked results

## Commit message
```
Integrated Pinecone
```