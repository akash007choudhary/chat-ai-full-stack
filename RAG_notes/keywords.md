
# RAG Concepts – Short Notes

## 1. What is Retrieval-Augmented Generation (RAG)?

- RAG combines information retrieval with AI text generation.
- It allows AI to answer questions using external knowledge sources like uploaded PDFs.
- It retrieves relevant information and provides it to the AI before generating an answer.

**Working:**

1. User asks a question.
2. System retrieves relevant document chunks.
3. Retrieved information is added to the AI prompt.
4. AI generates an answer using the provided context.

## 2. What is Context Injection?

- Context injection means adding retrieved information into the prompt sent to the AI.
- It provides the AI with relevant information from uploaded documents.
- It helps the AI generate document-specific answers.

**Example:**
Adding retrieved PDF paragraphs along with the user's question to the AI prompt.

## 3. Retrieval vs Generation

**Retrieval:**

- Finds relevant information from stored document chunks.
- Uses embeddings and vector similarity search.
- In SigmaGPT, MongoDB Atlas Vector Search performs retrieval.

**Generation:**

- Takes the retrieved information and user's question.
- Sends them to the AI model.
- Generates a meaningful natural-language response.

**Remember:** Retrieval finds information; generation creates the answer.

## 4. What is Prompt Engineering?

- Prompt engineering is the process of designing effective instructions for an AI model.
- It helps improve the relevance, accuracy and quality of responses.

**In SigmaGPT, prompts contain:**

1. System instructions – Define AI behaviour.
2. Retrieved context – Information from uploaded PDFs.
3. User question – What the user wants to know.

## 5. What are AI Hallucinations?

- Hallucination occurs when AI generates incorrect, fabricated or unsupported information.
- AI may produce convincing answers even when it doesn't have sufficient information.

**How RAG helps:**

- Provides relevant external information.
- Instructs AI to answer using retrieved context.
- Reduces the chances of generating unsupported answers.

**Note:** RAG reduces hallucinations but cannot eliminate them completely.

## 6. Why Should AI Answer From Retrieved Context?

- Provides document-specific answers.
- Improves response relevance.
- Reduces dependence on pretrained knowledge.
- Helps reduce hallucinations.
- Allows AI to use newly uploaded information without retraining the model.

## 7. Overall RAG Workflow

```text
User Question
     |
     v
Generate Query Embedding
     |
     v
MongoDB Vector Search
     |
     v
Retrieve Relevant Chunks
     |
     v
Context Injection
     |
     v
Prompt Engineering
     |
     v
AI Model (Generation)
     |
     v
Final Answer
```

## Quick Revision

| Concept            | Meaning                                        |
| ------------------ | ---------------------------------------------- |
| RAG                | Retrieval + AI Generation                      |
| Context Injection  | Adding retrieved information to the prompt     |
| Retrieval          | Finding relevant information                   |
| Generation         | Producing the final answer                     |
| Prompt Engineering | Designing effective AI instructions            |
| Hallucination      | Generating incorrect or fabricated information |
| Grounded Answer    | Answer supported by retrieved context          |
