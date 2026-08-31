# 🌲 Pinecone & Jina AI Document Ingestion & RAG Service

A high-performance **Fastify + TypeScript** API service for document parsing, vector embedding generation with **Jina AI**, vector database storage & namespace management with **Pinecone**, and Retrieval-Augmented Generation (**RAG**) AI Question Answering.

---

## ✨ Features

- 📄 **PDF Processing & Chunking**: Extract text from uploaded PDF documents and split them into semantic text chunks.
- 🧬 **Jina AI Vector Embeddings**: Generate high-dimensional vector embeddings with dynamic task selection (supporting both code and text embedding models).
- 🌲 **Pinecone Vector Database Integration**: Full index lifecycle management (create, list, describe, delete) and vector upsert/query operations.
- 📁 **Per-File Namespaces**: Automatically isolate vector embeddings into namespaces named after the uploaded document.
- 🔍 **Vector Similarity Search**: Perform top-$K$ similarity searches against specific document namespaces.
- 🤖 **AI RAG Question Answering**: Fetch top relevant chunks from a PDF namespace and synthesize grounded answers using Jina AI's completion API.
- 📚 **Interactive Swagger API Docs**: Auto-generated OpenAPI documentation available out-of-the-box.

---

## 🛠️ Tech Stack

- **Runtime**: Node.js, TypeScript
- **Web Framework**: Fastify, `fastify-type-provider-zod`
- **Vector Database**: `@pinecone-database/pinecone`
- **AI Embeddings & Generation**: Jina AI API
- **Document Parser**: `pdf-parse`
- **Schema Validation**: Zod
- **API Documentation**: `@fastify/swagger`, `@fastify/swagger-ui`

---

## ⚙️ Environment Variables

Create a `.env` file in the root directory:

```env
PORT=3000
NODE_ENV=development

# Pinecone Configuration
PINECONE_API_KEY=your_pinecone_api_key
PINECONE_INDEX=testdb
PINECONE_REGION=us-east-1

# Jina AI Configuration
JINA_API_KEY=your_jina_api_key
JINA_MODEL=jina-code-embeddings-1.5b
JINA_DIMENSIONS=1536
```

---

## 🚀 Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Run in Development Mode

```bash
npm run dev
```

### 3. Build & Run Production Bundle

```bash
npm run build
npm run start
```

### 4. Format Codebase

```bash
npm run format
```

---

## 📖 API Documentation & Endpoints

Once running, interactive OpenAPI Swagger documentation is accessible at:
👉 **`http://localhost:3000/documentation`**

### Ingestion & RAG Endpoints (`/api/ingestion`)

| Method | Endpoint                     | Description                                                                                   |
| :----- | :--------------------------- | :-------------------------------------------------------------------------------------------- |
| `POST` | `/api/ingestion/process-pdf` | Upload PDF file, extract text/chunks, generate embeddings, and index into Pinecone namespace. |
| `POST` | `/api/ingestion/query-pdf`   | Search top-$K$ matching vector chunks from a specific PDF namespace.                          |
| `POST` | `/api/ingestion/ask-pdf`     | **RAG QA**: Retrieve context chunks from namespace and generate an AI answer.                 |
| `GET`  | `/api/ingestion/health`      | Check ingestion service health.                                                               |

#### Request Examples

##### 1. Upload & Index PDF

```bash
curl -X POST http://localhost:3000/api/ingestion/process-pdf \
  -F "file=@sample.pdf" \
  -F "indexName=testdb"
```

##### 2. Vector Similarity Query

```json
POST /api/ingestion/query-pdf
{
  "question": "What is the core topic of the document?",
  "filename": "sample.pdf",
  "topK": 5
}
```

##### 3. AI RAG Question Answering

```json
POST /api/ingestion/ask-pdf
{
  "question": "Summarize the key findings in this PDF.",
  "filename": "sample.pdf",
  "topK": 5
}
```

---

### Pinecone Management Endpoints (`/api/pinecone`)

| Method   | Endpoint                      | Description                         |
| :------- | :---------------------------- | :---------------------------------- |
| `POST`   | `/api/pinecone/indexes`       | Create a new Pinecone index.        |
| `GET`    | `/api/pinecone/indexes`       | List all existing Pinecone indexes. |
| `GET`    | `/api/pinecone/indexes/:name` | Describe a specific index.          |
| `DELETE` | `/api/pinecone/indexes/:name` | Delete a Pinecone index.            |
