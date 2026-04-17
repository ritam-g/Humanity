# Step 3: Data Fetching

## What was built
- Research data service that integrates three medical research APIs
- PubMed article fetching with XML parsing
- OpenAlex scholarly article fetching
- ClinicalTrials.gov trial fetching
- Parallel data fetching for all sources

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
│   │   └── researchDataService.js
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

### src/services/researchDataService.js
- **fetchPubMedArticles**: Fetches articles from NCBI PubMed
  - Uses esearch to get IDs, then efetch for details
  - Parses XML response to extract title, abstract, date, journal
  - Returns up to 'limit' articles
  
- **parsePubMedXML**: Helper to parse PubMed XML format
  - Extracts PMID, title, abstract, publication date, journal
  
- **fetchOpenAlexArticles**: Fetches from OpenAlex academic search
  - Filters by title_and_abstract.search
  - Returns DOI, title, abstract, publication date
  
- **reconstructAbstract**: Reconstructs abstract from OpenAlex inverted index
  
- **fetchClinicalTrials**: Fetches from ClinicalTrials.gov
  - Returns trial ID, title, summary, status, phase, conditions
  
- **fetchAllResearchData**: Main function to fetch from all 3 sources in parallel
  - Returns combined results object with counts

## Flow
```
[ User Query ] 
   |
   ............⬇............
[ Research Data Service ]
   |
   +---+----------------+----------------+
   |   |                |                |
   v   v                v                v
[ PubMed ]        [ OpenAlex ]    [ ClinicalTrials ]
   |                |                |
   +---+----------------+----------------+
   |
   ............⬇............
[ Combined Results ]
```

1. Search term sent to all three APIs in parallel
2. PubMed: eSearch → eFetch → XML parse
3. OpenAlex: REST API → JSON parse
4. ClinicalTrials: REST API → JSON parse
5. Results combined and returned

## Commit message
```
Integrated research APIs
```