Today, we connected the existing PDF retrieval pipeline to the AI chat system. This completed the main integration of Retrieval-Augmented Generation (RAG) in SigmaGPT.

The goal is to let SigmaGPT answer questions using information retrieved from the PDF selected by the user.

## 2. Frontend: Sending the Selected Document ID

In `Chatwindow.jsx`, we updated the request body sent to the backend:

```js
body: JSON.stringify({
  message: userMessage,
  threadId: currthreadId,
  documentId: selectedDocument?._id || null,
}),
```

- `message`: the user's question.
- `threadId`: identifies the current conversation.
- `documentId`: identifies the selected PDF.
- If no PDF is selected, `documentId` is `null`.

This allows the backend to know which document should be used for retrieval.

## 3. Backend: Retrieving Relevant PDF Chunks

In `routes/chat.js`, we updated the request body destructuring:

```js
const { threadId, message, documentId } = req.body;
```

We then added retrieval logic before calling the AI:

```js
let context = "";

if (documentId) {
  const retrievedChunks = await similaritySearch(
    message,
    req.userId,
    documentId
  );

  context = retrievedChunks
    .map((chunk) => chunk.chunkText)
    .join("\n\n");
}

const assistantReply = await askAI(message, context);
```

### What this does

1. Checks whether a PDF is selected.
2. Calls `similaritySearch()` with the user's question, authenticated user's ID and selected document ID.
3. Retrieves the most relevant chunks from MongoDB Atlas Vector Search.
4. Combines the retrieved chunk text into one context string.
5. Passes the question and context to `askAI()`.

The retrieval function uses the same embedding model as document ingestion, then searches the `vector_index` using the question embedding. It returns the top matching chunks for the specified user and document.

## 4. AI Service: Passing Context to OpenRouter

In `utils/askAI.js`, we changed the function to accept an optional context:

```js
async function askAI(prompt, context = "") {
```

When context is available, the request includes instructions telling the AI to:

- Prioritise the provided document context.
- Avoid making up information not present in the document.
- Clearly say when the answer is not available in the document.
- Give a clear and helpful answer.

The user's question and retrieved PDF context are sent together to the OpenRouter chat completion API.

When no context is provided, the function follows the normal chat path and sends the user's prompt as before.

**Important:** We kept the existing model fallback list and 10-second timeout unchanged.

## 5. How the Complete RAG Flow Works

```text
User selects a PDF
        |
        v
User asks a question
        |
        v
Frontend sends message, threadId and documentId
        |
        v
Backend checks whether documentId exists
        |
        v
Generate embedding for the question
        |
        v
MongoDB Atlas Vector Search
        |
        v
Retrieve relevant PDF chunks
        |
        v
Combine chunks into context
        |
        v
Send context + question to OpenRouter
        |
        v
AI generates an answer
        |
        v
Save and return the assistant's reply
```

This is the RAG process:

| Stage        | What SigmaGPT does                                        |
| ------------ | --------------------------------------------------------- |
| Retrieval    | Finds relevant PDF chunks using vector search             |
| Augmentation | Adds the retrieved chunks to the AI request as context    |
| Generation   | The AI generates an answer using the question and context |

The prompt is the way we provide the retrieved context to the language model. The prompt by itself is not RAG; retrieval from the document and adding that retrieved information to the model request together form the RAG workflow.

## 6. Testing Completed

The following checks were performed:

- [X] Asked questions whose answers were present in the selected PDF.
- [X] Checked that the AI could identify information from the document.
- [X] Asked questions about information not present in the PDF.
- [X] Checked normal chat without selecting a PDF.
- [X] Switched between PDFs and tested document-specific answers.
- [X] Verified user-level document isolation.
- [X] Tested chat history persistence, opening previous conversations and deleting conversations.
- [X] Tested a protected API route without authentication; it returned **401 Unauthorized**, as expected.

## 7. Important Notes

- The AI model is accessed through OpenRouter, so a model may sometimes be busy, rate-limited or unavailable.
- The existing fallback loop tries other configured models when one fails.
- If no PDF is selected, SigmaGPT uses its normal chat flow.
- The current integration retrieves the top three matching chunks from the selected document.
- A future improvement is to handle the case where a PDF is selected but vector search returns zero relevant chunks, so the application can clearly report that no useful document context was found.

## 8. Current Project Status

The main RAG integration is implemented and the core flows tested.

Remaining work:

1. Complete additional edge-case and error-handling tests.
2. Review and organise frontend and backend code.
3. Prepare the project README and architecture documentation.
4. Configure persistent PDF storage and deploy the application.

**Today's main achievement:** Connected PDF-based semantic retrieval to SigmaGPT's AI response generation, completing the core RAG integration.
