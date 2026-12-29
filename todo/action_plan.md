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
- [X] Receive user question from frontend.
- [X] Generate embedding for user question.
- [X] Retrieve relevant chunks from MongoDB.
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

- [X] Add document upload section to SigmaGPT.
- [X] Display uploaded documents.
- [X] Show document processing status.
- [X] Add document selection functionality.
- [X] Add document chat functionality.
- [ ] Connect document chat with RAG API.
- [ ] Display AI-generated answers.
- [ ] Display source page numbers.
- [ ] Add loading indicators.
- [X] Handle API errors.
- [X] Maintain existing normal chat functionality.

**Expected Result:** Users can upload documents and interact with them through SigmaGPT.

---

# DAY 8 – Document Management and Multiple PDFs

### Implementation

- [X] Support multiple PDF uploads.
- [X] Display all uploaded documents.
- [X] Select a particular document for conversation.
- [X] Support searching across multiple selected documents.
- [ ] Delete uploaded documents.
- [ ] Delete associated chunks and embeddings.
- [ ] Delete physical PDF files.
- [X] Ensure users can access only their own documents.
- [X] Handle duplicate uploads appropriately.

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

- [X] Test small PDF uploads.
- [X] Test large PDF uploads.
- [X] Test multiple PDF uploads.
- [X] Test empty PDFs.
- [X] Test corrupted PDFs.
- [ ] Test questions with answers available in documents.
- [ ] Test questions with answers unavailable in documents.
- [ ] Test unrelated questions.
- [ ] Test multiple-document retrieval.
- [ ] Test user authentication and document privacy.
- [ ] Test document deletion.
- [ ] Test AI API failures.
- [ ] Test MongoDB connection failures.
