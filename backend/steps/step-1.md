# Step 1: Server + DB Setup

## What was built
- Basic Express server setup
- MongoDB connection via Mongoose
- Health check route
- Error handling middleware

## Folder structure
```
backend/
├── src/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   ├── services/
│   ├── routes/
│   ├── models/
│   ├── utils/
│   ├── middleware/
│   └── app.js
├── steps/
├── server.js
├── package.json
└── .env
```

## Files created

### package.json
- Project dependencies: express, mongoose, dotenv, cors, axios, openai, @xenova/transformers, @pinecone-database/pinecone

### .env
- Environment variables for MongoDB, HuggingFace, Pinecone, OpenAI, and Research APIs

### src/config/db.js
- **connectDB**: Async function to connect to MongoDB using mongoose
- Returns connection host on success
- Exits process on failure

### src/app.js
- Express app with CORS and JSON parsing middleware
- Health check route at `/api/health`
- Error handling middleware

### server.js
- Entry point that imports app and db connection
- Starts server on PORT from env (default 5000)

## Flow
```
[ User ] 
   |
   ............⬇............
[ Express Server (server.js) ]
   |
   ............⬇............
[ MongoDB Connection (db.js) ]
   |
   ............⬇............
[ Express App Routes (app.js) ]
```

1. server.js starts and calls connectDB()
2. connectDB() establishes MongoDB connection
3. Express app loads with middleware and routes
4. Server listens on configured port
5. Health endpoint available at /api/health

## Commit message
```
Initial backend setup
```