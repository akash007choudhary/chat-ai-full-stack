# SigmaGPT – RAG Implementation Checklist

**Goal:** Implement Retrieval-Augmented Generation (RAG) in SigmaGPT with PDF upload, document processing, semantic search and AI-powered document chat.

**Timeline:** 7–10 Days
**Approach:** Learn concepts → Implement → Test → Document.

---

# DAY 1 – PDF Upload System

### Concepts to Learn

- [X] What is Multer?
- [X] What is multipart/form-data?
- [X] Difference between JSON and multipart/form-data.
- [X] How file uploads work between React and Express.
- [X] How JWT authentication identifies the uploading user.

### Implementation

- [X] Install and configure Multer.
- [X] Create document upload API.
- [X] Configure PDF-only file validation.
- [X] Set maximum file size.
- [X] Store uploaded PDFs locally.
- [X] Associate uploaded documents with user ID.
- [X] Return document details after successful upload.
- [X] Test upload API using Postman.

### Frontend

- [X] Create DocumentUpload.jsx.
- [X] Add PDF upload button.
- [X] Implement file selection.
- [X] Connect frontend with upload API.
- [X] Display uploaded document name.
- [X] Show upload success/error messages.

**Expected Result:** Users can upload PDFs successfully.

---

# DAY 2 – PDF Text Extraction

### Concepts to Learn

- [ ] How PDF files store text.
- [ ] Text-based PDF vs scanned PDF.
- [ ] What is PDF parsing?
- [ ] How page-wise text extraction works.
- [ ] What is OCR? (Understand the concept; implementation later.)

### Implementation

- [ ] Select and install a PDF parsing library.
- [ ] Create pdfService.js.
- [ ] Read uploaded PDF files.
- [ ] Extract text from PDFs.
- [ ] Preserve page numbers.
- [ ] Handle empty PDFs.
- [ ] Handle corrupted or unsupported PDFs.
- [ ] Test extraction using different PDFs.

**Expected Result:** Extract readable text and page numbers from uploaded PDFs.

---

# DAY 3 – Text Chunking

### Concepts to Learn

- [ ] What is chunking?
- [ ] Why can't we send an entire PDF to an AI model?
- [ ] What are tokens?
- [ ] What is chunk size?
- [ ] What is chunk overlap?
- [ ] Why is overlap important?
- [ ] How chunking affects retrieval quality.

### Implementation

- [ ] Create chunkService.js.
- [ ] Divide extracted text into smaller chunks.
- [ ] Implement configurable chunk size.
- [ ] Implement chunk overlap.
- [ ] Preserve page numbers.
- [ ] Associate chunks with document ID and user ID.
- [ ] Test chunking with short and long PDFs.

**Initial experiment:** Approximately 500–800 tokens per chunk with 100-token overlap.

**Expected Result:** PDF text is converted into structured chunks.

---

# DAY 4 – Embeddings

### Concepts to Learn

- [ ] What are embeddings?
- [ ] How does text become a numerical vector?
- [ ] What is an embedding model?
- [ ] What is vector dimensionality?
- [ ] What is semantic similarity?
- [ ] What is cosine similarity?
- [ ] Difference between keyword search and semantic search.
- [ ] Difference between embedding models and generative AI models.

### Implementation

- [ ] Select a free embedding model/API.
- [ ] Create embeddingService.js.
- [ ] Send document chunks to embedding API.
- [ ] Generate embeddings for each chunk.
- [ ] Handle API errors and rate limits.
- [ ] Verify embedding dimensions.
- [ ] Test embedding generation.

**Expected Result:** Every document chunk has a corresponding embedding vector.

---

# DAY 5 – MongoDB Atlas Vector Search

### Concepts to Learn

- [ ] What is a vector database?
- [ ] What is vector indexing?
- [ ] What is MongoDB Atlas Vector Search?
- [ ] What is similarity search?
- [ ] What is Top-K retrieval?
- [ ] How are vectors stored and searched?

### Implementation

- [ ] Create document schema.
- [ ] Create documentChunks schema.
- [ ] Store document metadata.
- [ ] Store chunks and their embeddings.
- [ ] Create MongoDB Atlas Vector Search index.
- [ ] Configure vector dimensions and similarity metric.
- [ ] Implement vector search query.
- [ ] Filter search results by user ID and document ID.
- [ ] Test retrieval with sample questions.

**Expected Result:** Retrieve relevant document chunks using semantic similarity.

---

# DAY 6 – Complete RAG Pipeline

### Concepts to Learn

- [ ] What is Retrieval-Augmented Generation?
- [ ] What is context injection?
- [ ] How does retrieval connect with AI generation?
- [ ] What is prompt engineering?
- [ ] What are hallucinations?
- [ ] Why should the AI answer from retrieved context?

### Implementation

- [ ] Create ragService.js.
- [ ] Receive user question from frontend.
- [ ] Generate embedding for user question.
- [ ] Retrieve relevant chunks from MongoDB.
- [ ] Construct contextual prompt.
- [ ] Send question and retrieved context to OpenRouter.
- [ ] Receive AI-generated answer.
- [ ] Return answer to frontend.
- [ ] Handle cases where no relevant chunks are found.
- [ ] Instruct AI not to invent document information.

**Expected Result:** SigmaGPT answers questions using uploaded PDF content.

---

# DAY 7 – Frontend Integration

### Implementation

- [ ] Add document upload section to SigmaGPT.
- [ ] Display uploaded documents.
- [ ] Show document processing status.
- [ ] Add document selection functionality.
- [ ] Add document chat functionality.
- [ ] Connect document chat with RAG API.
- [ ] Display AI-generated answers.
- [ ] Display source page numbers.
- [ ] Add loading indicators.
- [ ] Handle API errors.
- [ ] Maintain existing normal chat functionality.

**Expected Result:** Users can upload documents and interact with them through SigmaGPT.

---

# DAY 8 – Document Management and Multiple PDFs

### Implementation

- [ ] Support multiple PDF uploads.
- [ ] Display all uploaded documents.
- [ ] Select a particular document for conversation.
- [ ] Support searching across multiple selected documents.
- [ ] Delete uploaded documents.
- [ ] Delete associated chunks and embeddings.
- [ ] Delete physical PDF files.
- [ ] Ensure users can access only their own documents.
- [ ] Handle duplicate uploads appropriately.

### Concepts to Learn

- [ ] Document metadata.
- [ ] Database relationships using IDs.
- [ ] User-level data isolation.
- [ ] Cascading deletion.

**Expected Result:** Complete document management system.

---

# DAY 9 – Advanced RAG Features

### Implementation

- [ ] Generate document summaries.
- [ ] Support follow-up questions using conversation history.
- [ ] Display source document names.
- [ ] Display relevant page numbers.
- [ ] Allow document-specific conversations.
- [ ] Add an option to generate MCQs.
- [ ] Add an option to generate study notes.

### Concepts to Learn

- [ ] Conversation-aware RAG.
- [ ] Context window limitations.
- [ ] Retrieval quality.
- [ ] Basic RAG evaluation.

**Expected Result:** A more useful AI-powered document assistant.

---

# DAY 10 – Testing and Finalisation

### Testing

- [ ] Test small PDF uploads.
- [ ] Test large PDF uploads.
- [ ] Test multiple PDF uploads.
- [ ] Test empty PDFs.
- [ ] Test corrupted PDFs.
- [ ] Test questions with answers available in documents.
- [ ] Test questions with answers unavailable in documents.
- [ ] Test unrelated questions.
- [ ] Test multiple-document retrieval.
- [ ] Test user authentication and document privacy.
- [ ] Test document deletion.
- [ ] Test AI API failures.
- [ ] Test MongoDB connection failures.

### Documentation

- [ ] Update project README.
- [ ] Add RAG architecture diagram.
- [ ] Document the ingestion pipeline.
- [ ] Document the retrieval pipeline.
- [ ] Document technologies and libraries.
- [ ] Add screenshots of important features.
- [ ] Document major technical challenges.

**Expected Result:** Tested and documented RAG implementation.

---

# FINAL RAG ARCHITECTURE

## 1. Document Ingestion

PDF Upload → Multer → PDF Extraction → Chunking → Embeddings → MongoDB Vector Storage

## 2. Retrieval and Generation

User Question → Question Embedding → Vector Search → Relevant Chunks → Contextual Prompt → OpenRouter → AI Answer

---

# IMPORTANT TECHNOLOGIES TO LEARN

- [ ] Multer
- [ ] PDF parsing library
- [ ] Text chunking
- [ ] Embedding models
- [ ] Vector embeddings
- [ ] Cosine similarity
- [ ] MongoDB Atlas Vector Search
- [ ] Retrieval-Augmented Generation
- [ ] Prompt engineering
- [ ] Context injection
- [ ] OpenRouter API
- [ ] JWT-based document security

---

# COMPLETION CRITERIA

The RAG implementation is complete when:

- [ ] Users can upload PDFs.
- [ ] PDF text can be extracted.
- [ ] Text can be divided into chunks.
- [ ] Embeddings can be generated.
- [ ] Embeddings can be stored in MongoDB.
- [ ] Relevant chunks can be retrieved using vector search.
- [ ] Retrieved context can be sent to an AI model.
- [ ] AI can answer questions using document content.
- [ ] Answers include source references.
- [ ] Multiple documents can be managed.
- [ ] Existing authentication and normal chat continue working.
- [ ] Users cannot access other users' documents.
