📄 COPY EVERYTHING BELOW (MARKDOWN FILE)
# 🧠 Curalink — AI Medical Research Assistant (Full Guide)

---

# 🚀 Overview

Curalink is an **AI-powered Medical Research Assistant**.

### 🧠 Input:
- Disease (e.g., Lung Cancer)
- Query (e.g., Latest treatment)
- Optional location

### ⚡ Output:
- Condition overview
- Research insights (papers)
- Clinical trials
- Source-backed structured answer

---

# 🎯 Core Idea


User Query → Fetch Data → Embed → Search → Rank → LLM → Answer


---

# 🧩 FULL SYSTEM FLOW (DETAILED DIAGRAM)


[ USER (Frontend) ]
|
| enters query + disease
|
.....................⬇.....................

[ BACKEND API ]
|
| receives request
|
.....................⬇.....................

[ QUERY EXPANSION ]
|
| "latest treatment"
| ↓
| "latest treatment + lung cancer"
|
.....................⬇.....................

[ DATA FETCHING ]
|
|----> PubMed (50–100 papers)
|----> OpenAlex (50–100 papers)
|----> ClinicalTrials
|
.....................⬇.....................

[ RAW DATA POOL ]
|
| ~100–200 papers (UNFILTERED)
|
.....................⬇.....................

[ CLEAN + NORMALIZE ]
|
| title, abstract, authors, year, url
|
.....................⬇.....................

[ EMBEDDING GENERATION ]
|
| text → vector
|
.....................⬇.....................

[ PINECONE (VECTOR DB) ]
|
| store embeddings
|
.....................⬇.....................

[ QUERY EMBEDDING ]
|
| query → vector
|
.....................⬇.....................

[ SIMILARITY SEARCH ]
|
| top 20 results
|
.....................⬇.....................

[ RE-RANKING ]
|
| relevance + recency + credibility
|
| final → top 6–8
|
.....................⬇.....................

[ LLM ]
|
| reasoning + summarization
|
.....................⬇.....................

[ STRUCTURED RESPONSE ]
|
| overview + research + trials + sources
|
.....................⬇.....................

[ FRONTEND DISPLAY ]


---

# 🏗️ STEP-BY-STEP IMPLEMENTATION

---

## 🥇 STEP 1: MERN SETUP

### ✅ Tasks:
- Setup React frontend
- Setup Node + Express backend
- Setup MongoDB

### 🎯 Output:
- Chat UI working
- API `/ask` working

---

## 🥈 STEP 2: DATA FETCHING

### ✅ Tasks:
- Integrate:
  - PubMed API
  - OpenAlex API
  - ClinicalTrials API

### 🔥 Important:
- Fetch **50–100 papers**
- DO NOT filter here

### 📦 Output:

papers: 100+
trials: 20+


---

## 🥉 STEP 3: EMBEDDING + PINECONE (RAG CORE)

### ✅ Tasks:

#### 1. Prepare text:

text = title + abstract


#### 2. Generate embeddings:
- Use sentence-transformers

#### 3. Store in Pinecone:

{
id: "paper1",
values: [vector],
metadata: { title, abstract, year, source, url }
}


---

### 🔥 IMPORTANT:

✔ Store embeddings in Pinecone  
✔ You will search from Pinecone later  

---

### 📊 Diagram:


[ Papers ]
↓
[ Text ]
↓
[ Embeddings ]
↓
[ Pinecone DB ]


---

## 🏅 STEP 4: SEARCH + RANKING

### ✅ Tasks:

#### 1. Convert query → embedding

#### 2. Search Pinecone:

topK = 20


#### 3. Re-rank:
- Similarity
- Latest papers
- Trusted source

---

### 📊 Diagram:


[ Query ]
↓
[ Embedding ]
↓
[ Pinecone Search ]
↓
[ Top 20 ]
↓
[ Re-ranking ]
↓
[ Top 6–8 ]


---

## 🏆 STEP 5: LLM RESPONSE

### ✅ Tasks:

Send to LLM:
- Query
- Top papers
- Clinical trials
- Chat history

---

### Output format:
Overview
Research Insights
Clinical Trials
Sources

---

### 📊 Diagram:


[ Top Papers + Trials ]
+
[ User Query ]
↓
[ LLM ]
↓
[ Structured Answer ]


---

# 🧠 RAG UNDERSTANDING


Retrieve → Embed → Search → Rank → Generate


---

# ⚠️ COMMON MISTAKES

❌ Sending all 100 papers to LLM  
❌ No embeddings  
❌ Only keyword search  

---

# ✅ CORRECT APPROACH

✔ Fetch large data  
✔ Use embeddings  
✔ Filter top 6–8  
✔ Use LLM for reasoning  

---

# 🏆 FINAL WINNING FLOW


User Query
↓
Fetch 100+ papers
↓
Convert to embeddings
↓
Store in Pinecone
↓
Search top 20
↓
Filter top 6–8
↓
Send to LLM
↓
Structured Answer


---

# 🎯 FINAL MINDSET

Think like:

👉 Google Scholar + ChatGPT + Doctor

---

# 🚀 DONE

You now have:
- Full architecture
- Step-by-step plan
- RAG clarity
- Pinecone usage

---
