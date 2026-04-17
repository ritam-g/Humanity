# Step 2: Query Controller

## What was built
- Query model for MongoDB to store user queries
- Query expansion service with medical term mappings
- Query controller with POST and GET endpoints
- Query routes module

## Folder structure
```
backend/
├── src/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   └── queryController.js
│   ├── services/
│   │   └── queryService.js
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

### src/models/Query.js
- **QuerySchema**: MongoDB schema for storing medical queries
  - disease: Required string for the disease/condition
  - originalQuery: The user's original query
  - expandedQuery: The expanded query with medical terms
  - status: Enum (pending, processing, completed, failed)
  - response: Mixed type for storing final response
  - createdAt/completedAt: Timestamps

### src/services/queryService.js
- **expandQuery**: Takes disease and userQuery, expands with medical terms
  - Contains predefined medical term mappings for common conditions
  - Returns expanded query with keywords and search terms
- **formatQueryForAPI**: Formats the query object for external API calls

### src/controllers/queryController.js
- **handleQuery**: POST endpoint to process user queries
  - Validates disease and query fields
  - Expands the query using queryService
  - Saves to MongoDB and returns response
- **getQueryStatus**: GET endpoint to retrieve query status by ID
- **updateQueryResponse**: Helper function to update query with LLM response

### src/routes/queryRoutes.js
- POST /api/query - Submit new medical query
- GET /api/query/:id - Get query status

### src/app.js (updated)
- Added queryRoutes to the Express app

## Flow
```
[ User ] 
   |
   ............⬇............
[ Express POST /api/query ]
   |
   ............⬇............
[ queryController.handleQuery ]
   |
   ............⬇............
[ queryService.expandQuery ]
   |
   ............⬇............
[ Query Model → MongoDB ]
   |
   ............⬇............
[ Response to User ]
```

1. User sends POST request with disease and query
2. Controller validates input
3. QueryService expands the query with medical terms
4. Query model saves to MongoDB
5. Expanded query and keywords returned to user

## Commit message
```
Added query controller and expansion logic
```