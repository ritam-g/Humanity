# Step 4: Embeddings

## What was built
- Embedding service using HuggingFace Transformers (@xenova/transformers)
- Uses all-MiniLM-L6-v2 model for efficient embeddings
- Batch embedding generation support
- Document and query embedding creation helpers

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
│   │   └── embeddingService.js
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

### src/services/embeddingService.js
- **getEmbeddingModel**: Singleton pattern to initialize embedding model
  - Uses Xenova/all-MiniLM-L6-v2 (384-dimensional embeddings)
  - Caches model instance for reuse
  
- **generateEmbedding**: Creates embedding vector for single text
  - Input text is encoded and pooled with mean pooling
  - Output is normalized vector
  
- **generateEmbeddingsBatch**: Batch processing for multiple texts
  - Iterates through texts and generates embeddings
  - Useful for indexing multiple documents
  
- **createDocumentEmbedding**: Creates Pinecone-ready document object
  - Combines title and abstract/summary
  - Includes metadata for retrieval
  
- **createQueryEmbedding**: Creates embedding for search query

## Flow
```
[ Raw Text ]
   |
   ............⬇............
[ Embedding Model (all-MiniLM-L6-v2) ]
   |
   +---+----------------+
   |   |                |
   v   v                v
[ Pooling ] ---- [ Normalization ]
   |
   ............⬇............
[ 384-dim Vector ]
```

1. Text input (max 512 tokens)
2. Model encodes text to hidden states
3. Mean pooling aggregates token embeddings
4. L2 normalization for cosine similarity
5. Returns 384-dimensional vector

## Commit message
```
Added embedding generation
```