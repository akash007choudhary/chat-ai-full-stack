
# Similarity Search and Cosine Similarity

## 1. Introduction

In a Retrieval-Augmented Generation (RAG) system, we need to find relevant information from uploaded documents before sending it to an AI model.

For example, suppose a user uploads a PDF about Artificial Intelligence and asks:

**"What are the benefits of AI?"**

The PDF may contain hundreds of text chunks. We need to identify which chunks contain information relevant to the user's question.

This process is called **Similarity Search**.

Similarity Search uses embeddings to identify text that has a similar meaning to the user's query.

---

# 2. What is Similarity Search?

Similarity Search is a technique used to find the most similar or relevant items from a collection of data.

In RAG, we use similarity search to find document chunks that are semantically related to a user's question.

### Example

Suppose an uploaded PDF contains the following chunks:

| Chunk   | Content                                 |
| ------- | --------------------------------------- |
| Chunk 1 | Introduction to Artificial Intelligence |
| Chunk 2 | Advantages of Artificial Intelligence   |
| Chunk 3 | History of Computer Science             |
| Chunk 4 | Applications of Machine Learning        |

The user asks:

"What are the benefits of AI?"

Notice that the user's question uses the word "benefits", whereas the PDF uses the word "advantages".

A simple keyword search might not identify the relationship properly.

However, semantic search can identify that both words represent similar meanings in this context.

It does this by comparing embeddings.

### How Similarity Search Works

1. Convert the user's question into an embedding.
2. Take the embeddings of the stored document chunks.
3. Compare the question embedding with each chunk embedding.
4. Calculate similarity scores.
5. Rank chunks according to their similarity scores.
6. Retrieve the most relevant chunks.

**Important:** Similarity Search compares the numerical representations of meaning rather than simply matching exact words.

---

# 3. What is Semantic Similarity?

Semantic similarity means measuring how close two pieces of text are in terms of their meaning.

For example:

- "What are the benefits of AI?"
- "Explain the advantages of artificial intelligence."

These sentences use different words but communicate almost the same idea.

An embedding model converts these sentences into numerical vectors.

Texts with related meanings may produce vectors that point in similar directions in the embedding space.

Similarity search uses these vectors to identify related content.

### Keyword Search vs Semantic Search

| Keyword Search                                    | Semantic Search                                          |
| ------------------------------------------------- | -------------------------------------------------------- |
| Searches for matching words.                      | Searches for similar meanings.                           |
| Depends heavily on exact words.                   | Can identify relationships between different words.      |
| May miss relevant content with different wording. | Can retrieve relevant content even when wording differs. |
| Usually works with text matching.                 | Uses embeddings and similarity calculations.             |

Example:

Query: "Benefits of AI"

Document text: "Advantages of Artificial Intelligence"

- Keyword search may fail to find an exact match.
- Semantic search can identify the relationship between the two sentences.

---

# 4. What is Cosine Similarity?

Cosine Similarity is a mathematical technique used to measure the similarity between two vectors.

In our RAG system:

- Vector A represents the user's question.
- Vector B represents a document chunk.

Cosine similarity calculates how similar these two vectors are by measuring the cosine of the angle between them.

### Basic Intuition

Imagine two arrows representing two vectors.

- If both arrows point in the same direction, their cosine similarity is high.
- If they are perpendicular, their cosine similarity is zero.
- If they point in opposite directions, their cosine similarity is negative.

Therefore, a smaller angle generally means higher cosine similarity.

### Cosine Similarity Formula

Cosine Similarity is calculated using:

    Cosine Similarity(A, B) = (A · B) / (||A|| × ||B||)

Where:

- A and B are the two vectors.
- A · B represents the dot product.
- ||A|| represents the magnitude or length of vector A.
- ||B|| represents the magnitude or length of vector B.

---

# 5. Understanding the Cosine Similarity Formula

Let's understand every component.

## A. Dot Product

The dot product is calculated by multiplying corresponding elements of two vectors and adding the results.

Example:

    A = [2, 3]
    B = [4, 5]

Dot Product:

    A · B = (2 × 4) + (3 × 5)

    A · B = 8 + 15

    A · B = 23

For three-dimensional vectors:

    A = [2, 3, 4]
    B = [1, 5, 2]

    A · B = (2 × 1) + (3 × 5) + (4 × 2)

    A · B = 2 + 15 + 8

    A · B = 25

## B. Magnitude of a Vector

Magnitude means the length of a vector.

For a two-dimensional vector:

    A = [2, 3]

Magnitude:

    ||A|| = √(2² + 3²)

    ||A|| = √(4 + 9)

    ||A|| = √13

For a three-dimensional vector:

    A = [2, 3, 4]

Magnitude:

    ||A|| = √(2² + 3² + 4²)

    ||A|| = √29

Similarly, for vector B:

    B = [1, 5, 2]

    ||B|| = √(1² + 5² + 2²)

    ||B|| = √30

## C. Complete Cosine Similarity Calculation

We have:

    A = [2, 3, 4]
    B = [1, 5, 2]

Dot Product:

    A · B = 25

Magnitude of A:

    ||A|| = √29

Magnitude of B:

    ||B|| = √30

Putting everything into the formula:

    Cosine Similarity = 25 / (√29 × √30)

    Cosine Similarity ≈ 0.847

Therefore, the cosine similarity between these two vectors is approximately 0.847.

This indicates that the vectors point in relatively similar directions.

---

# 6. Understanding 384-Dimensional Embeddings

This is particularly important for our SigmaGPT project.

We are using the embedding model:

    sentence-transformers/all-MiniLM-L6-v2

This model generates embeddings containing **384 numerical values**.

These are called 384-dimensional vectors.

Example:

    A = [0.12, 0.45, 0.67, 0.21, ..., 384 values]

    B = [0.15, 0.41, 0.62, 0.25, ..., 384 values]

Here:

- A can represent the user's question.
- B can represent a document chunk.

We need to calculate cosine similarity between these two vectors.

### Does the Formula Change for 384 Dimensions?

No.

The formula remains exactly the same.

The only difference is that instead of calculating using 2 or 3 numbers, we calculate using 384 numbers.

### Dot Product for 384 Dimensions

Multiply all 384 corresponding elements and add the results.

    A · B = A1B1 + A2B2 + A3B3 + ... + A384B384

Mathematically:

    A · B = Σ(Ai × Bi), where i = 1 to 384

### Magnitude of A

Calculate the square of every element, add them, and take the square root.

    ||A|| = √(A1² + A2² + ... + A384²)

### Magnitude of B

Similarly:

    ||B|| = √(B1² + B2² + ... + B384²)

### Final Formula

    Cosine Similarity =
    (Σ AiBi) / (√Σ Ai² × √Σ Bi²)

Therefore, the same cosine similarity formula works for vectors of any dimension.

**384 dimensions simply means that each vector contains 384 numerical values.**

---

# 7. Vector Normalization

In our SigmaGPT project, we use the following code in `embeddingService.js`:

    const output = await model(texts, {
        pooling: "mean",
        normalize: true
    });

The `normalize: true` option normalizes the generated vectors.

A normalized vector has a magnitude approximately equal to 1.

Mathematically:

    ||A|| = 1

    ||B|| = 1

Our original cosine similarity formula is:

    Cosine Similarity = (A · B) / (||A|| × ||B||)

After normalization:

    Cosine Similarity = (A · B) / (1 × 1)

Therefore:

    Cosine Similarity = A · B

**Important:** For normalized vectors, cosine similarity can be calculated using only the dot product.

This is why normalized embeddings are convenient for similarity calculations.

---

# 8. Cosine Similarity Score Interpretation

Cosine similarity theoretically ranges from -1 to +1.

| Score | Interpretation                               |
| ----- | -------------------------------------------- |
| +1    | Vectors point in exactly the same direction. |
| +0.8  | Strong directional similarity.               |
| +0.5  | Some directional similarity.                 |
| 0     | Perpendicular vectors.                       |
| -1    | Vectors point in opposite directions.        |

These are illustrative mathematical interpretations, not fixed relevance thresholds.

In real text embeddings, score distributions depend on the embedding model and the dataset.

A higher cosine similarity score generally indicates greater semantic similarity.

However, a high score does not guarantee that a chunk contains a correct or sufficient answer.

---

# 9. What is Top-K Retrieval?

Suppose a PDF contains 100 chunks.

A user asks a question.

After similarity search, we calculate similarity scores for all 100 chunks.

Should we send all 100 chunks to the AI model?

No.

Sending unnecessary chunks:

- Wastes tokens.
- Increases processing costs.
- Can exceed the model's context window.
- May introduce irrelevant information.

Instead, we retrieve only the most relevant chunks.

This is called **Top-K Retrieval**.

### Example

Suppose similarity search produces these scores:

| Chunk   | Similarity Score |
| ------- | ---------------: |
| Chunk 1 |             0.72 |
| Chunk 2 |             0.94 |
| Chunk 3 |             0.18 |
| Chunk 4 |             0.81 |
| Chunk 5 |             0.65 |

If K = 3, we retrieve:

1. Chunk 2 → 0.94
2. Chunk 4 → 0.81
3. Chunk 1 → 0.72

These three chunks are passed to the AI model as context.

### Retrieval Flow

    100 Document Chunks
            |
            v
      Similarity Search
            |
            v
      Calculate Scores
            |
            v
       Rank the Chunks
            |
            v
       Select Top 3
            |
            v
      Send to AI Model

K represents the number of results we want to retrieve.

For example:

- K = 3 means retrieve the top 3 chunks.
- K = 5 means retrieve the top 5 chunks.

The value of K can be adjusted depending on retrieval quality and the available context window.

---

# 10. How Similarity Search Works in SigmaGPT

Let's connect all the concepts with our actual project.

### Current Architecture

We have already implemented:

    PDF Upload
         |
         v
    PDF Text Extraction
         |
         v
       Chunking
         |
         v
    Embedding Generation
         |
         v
    Store in MongoDB
         |
         v
    DocumentChunks Collection

Each document chunk contains:

- documentId
- userId
- pageNumber
- chunkIndex
- chunkText
- embedding

The embedding field contains a 384-dimensional vector.

### What Happens When a User Asks a Question?

Suppose the user asks:

"What are the advantages of AI?"

Our backend performs:

**Step 1: Generate Query Embedding**

Convert the user's question into a 384-dimensional vector using the same embedding model.

**Step 2: Retrieve Stored Embeddings**

Search the stored document chunk embeddings.

**Step 3: Calculate Similarity**

Compare the question embedding with the stored chunk embeddings.

**Step 4: Rank Results**

Rank the chunks based on their cosine similarity scores.

**Step 5: Top-K Retrieval**

Select the most relevant chunks.

**Step 6: Context Injection**

Send the original question and retrieved chunk text to OpenRouter.

**Step 7: Generate Answer**

The AI model uses the retrieved context to generate an answer.

### Complete Architecture

    USER QUESTION
          |
          v
    Generate Question Embedding
          |
          v
    384-Dimensional Query Vector
          |
          v
    MongoDB Atlas Vector Search
          |
          v
    Compare with Stored Embeddings
          |
          v
    Calculate Similarity Scores
          |
          v
    Retrieve Top-K Chunks
          |
          v
    Construct Contextual Prompt
          |
          v
    Send to OpenRouter
          |
          v
    Generate AI Answer
          |
          v
    DISPLAY ANSWER

---

# 11. Similarity Search vs Cosine Similarity vs Top-K Retrieval

These concepts are related but have different purposes.

| Concept           | Meaning                                                 |
| ----------------- | ------------------------------------------------------- |
| Embeddings        | Convert text into numerical vectors.                    |
| Similarity Search | Find relevant items by comparing their representations. |
| Cosine Similarity | Measures directional similarity between two vectors.    |
| Top-K Retrieval   | Selects the K most relevant results.                    |
| Vector Database   | Stores and searches vector embeddings.                  |
| Vector Index      | Helps perform vector searches efficiently.              |

---

# 12. Why Do We Need MongoDB Atlas Vector Search?

There are two common approaches to performing similarity search.

### Approach 1: Manual Cosine Similarity

1. Fetch stored embeddings from MongoDB.
2. Calculate cosine similarity using JavaScript.
3. Rank the results.
4. Retrieve the Top-K chunks.

This approach is useful for learning and small-scale experimentation.

However, fetching and comparing every vector in application memory becomes less efficient as the dataset grows.

### Approach 2: MongoDB Atlas Vector Search

MongoDB provides Atlas Vector Search to perform vector similarity searches using a vector index.

Advantages:

- Performs vector retrieval inside MongoDB.
- Supports similarity-based ranking.
- Supports Top-K retrieval.
- Supports filtering.
- Avoids manually implementing vector comparison in application code.

For SigmaGPT, we will use MongoDB Atlas Vector Search.

Our configuration will use:

| Setting           | Value          |
| ----------------- | -------------- |
| Collection        | DocumentChunks |
| Vector field      | embedding      |
| Dimensions        | 384            |
| Similarity metric | cosine         |

The dimensions must match the output dimensions of our embedding model.

We will also filter results using the authenticated user's ID and selected document ID to ensure that users only retrieve their own document chunks.

---

# 13. Important Points to Remember

1. Embeddings convert text into numerical vectors.
2. Our embedding model generates 384-dimensional vectors.
3. Each dimension represents part of the learned numerical representation of the text.
4. Similarity Search finds semantically related content.
5. Cosine Similarity measures the directional similarity between two vectors.
6. The cosine similarity formula works with any number of dimensions.
7. Normalized vectors have a magnitude approximately equal to 1.
8. For normalized vectors, cosine similarity is equal to their dot product.
9. Top-K Retrieval selects only the most relevant chunks.
10. MongoDB Atlas Vector Search performs vector retrieval using an index.

---

# 14. Interview Questions and Answers

### Q1. What is Similarity Search?

Similarity Search is a technique used to find items that are similar to a given query. In RAG, it helps retrieve relevant document chunks by comparing their embeddings with the query embedding.

### Q2. What is Cosine Similarity?

Cosine Similarity is a mathematical method used to measure the similarity between two vectors by calculating the cosine of the angle between them.

### Q3. Why do we use Cosine Similarity in RAG?

We use cosine similarity to compare the embedding of a user's question with stored document chunk embeddings and identify semantically relevant chunks.

### Q4. What is a 384-dimensional embedding?

It is a numerical vector containing 384 values generated by our embedding model, `all-MiniLM-L6-v2`.

### Q5. Does cosine similarity change for 384 dimensions?

No. The formula remains the same. We simply perform the dot product and magnitude calculations using all 384 values.

### Q6. What is vector normalization?

Vector normalization scales a vector so that its magnitude becomes 1. For normalized vectors, cosine similarity can be calculated using only the dot product.

### Q7. What is Top-K Retrieval?

Top-K Retrieval selects the K most relevant results from a collection based on their similarity scores.

### Q8. Why not send the entire PDF to the AI model?

Sending the entire PDF may exceed the model's context limit and waste tokens. RAG retrieves only relevant chunks and sends them as context.

### Q9. What is the difference between Similarity Search and Cosine Similarity?

Similarity Search is the overall process of finding relevant items, whereas cosine similarity is one mathematical method used to measure how similar two vectors are.

### Q10. Why are we using MongoDB Atlas Vector Search?

It allows us to perform vector similarity searches directly on stored embeddings using a vector index, instead of manually fetching and comparing every vector in our Node.js application.

---

# 15. Final Summary

Remember the complete flow:

    TEXT
      |
      v
    EMBEDDINGS
      |
      v
    NUMERICAL VECTORS
      |
      v
    COSINE SIMILARITY
      |
      v
    SIMILARITY SEARCH
      |
      v
    TOP-K RETRIEVAL
      |
      v
    RELEVANT DOCUMENT CHUNKS
      |
      v
    AI GENERATION

**In SigmaGPT:**

We convert PDF chunks and user questions into 384-dimensional embeddings. MongoDB Atlas Vector Search compares these embeddings using cosine similarity and retrieves the most relevant chunks. We then pass the retrieved text to OpenRouter, which generates an answer using the PDF content.

**This completes the conceptual foundation of similarity search and cosine similarity for our RAG implementation.**
