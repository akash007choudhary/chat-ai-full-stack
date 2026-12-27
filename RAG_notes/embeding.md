
from pathlib import Path

content = r"""# SigmaGPT — Embedding Generation and Storage in RAG

## 1. What are embeddings?

An **embedding** is a numerical representation of text. An embedding model converts text into a vector (an array of numbers) so that software can compare the meaning of different pieces of text.

For example:

```text
"Artificial Intelligence is transforming technology."
                         |
                         v
                Embedding model
                         |
                         v
          [0.12, -0.04, 0.31, ...]
                    384 numbers
```

The numbers are not a readable copy of the sentence. They are a representation that can be used for semantic similarity search.

SigmaGPT uses embeddings to find PDF passages that are relevant to a user's question.

## 2. Library vs. model vs. embedding

These three terms mean different things:

| Term      | Meaning in SigmaGPT                                                                    |
| --------- | -------------------------------------------------------------------------------------- |
| Library   | `@huggingface/transformers` — JavaScript tools used to load and run a model         |
| Model     | `sentence-transformers/all-MiniLM-L6-v2` — the pretrained model that processes text |
| Embedding | The 384-number vector returned by the model for a piece of text                        |

Installing the library does not itself install the model weights. The model files are downloaded when the application first loads the model.

## 3. Model selected for SigmaGPT

**Model:** `sentence-transformers/all-MiniLM-L6-v2`

- Produces 384-dimensional sentence embeddings.
- Can run locally through Transformers.js.
- Does not require a paid embedding API for each request.
- The model files are downloaded when first loaded and can then be reused from the local cache.
- The model still needs CPU/RAM (or other supported compute) wherever the backend runs.

Model page: https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2

Transformers.js documentation: https://huggingface.co/docs/transformers.js

> Important deployment note: “Free model” means there is no per-request embedding API bill when self-hosted. It does **not** mean hosting is free. The deployed server must have enough memory and compute to run the model. Users do not install the model; the backend runs it for them.

## 4. Install the library

From the `backend` directory:

```bash
npm install @huggingface/transformers
```

This adds the Transformers.js package to the Node.js backend.

## 5. Backend file structure

The relevant files are:

```text
backend/
├── models/
│   ├── documents.js
│   └── documentChunks.js
├── routes/
│   └── documents.js
├── services/
│   ├── pdfService.js
│   ├── chunkText.js
│   └── embeddingService.js
├── testEmbedding.js
└── server.js
```

`testEmbedding.js` is a temporary development test. It is not part of the production request flow.

## 6. The embedding service

File: `services/embeddingService.js`

The service has three responsibilities:

1. Load the model.
2. Reuse the loaded model rather than loading it for every text.
3. Generate one embedding or embeddings for multiple texts.

Current implementation:

```javascript
const { pipeline } = require("@huggingface/transformers");

let extractor = null;

// Load the model only once per running Node.js process
const loadModel = async () => {
    if (!extractor) {
        console.log("Loading embedding model...");

        extractor = await pipeline(
            "feature-extraction",
            "sentence-transformers/all-MiniLM-L6-v2"
        );

        console.log("Embedding model loaded successfully!");
    }

    return extractor;
};

// Generate an embedding for one text
const generateEmbedding = async (text) => {
    const model = await loadModel();

    const output = await model(text, {
        pooling: "mean",
        normalize: true
    });

    const embedding = output.tolist()[0];

    return embedding;
};

// Generate embeddings for multiple texts
const generateEmbeddings = async (texts) => {
    const model = await loadModel();

    const output = await model(texts, {
        pooling: "mean",
        normalize: true
    });

    const embeddings = output.tolist();

    return embeddings;
};

module.exports = {
    loadModel,
    generateEmbedding,
    generateEmbeddings
};
```

### 6.1 Why is `extractor` outside the functions?

```javascript
let extractor = null;
```

This variable is kept at module scope. Once the model is loaded, the variable holds the pipeline so later calls can reuse it.

The condition:

```javascript
if (!extractor)
```

prevents the code from loading a new model pipeline on every call.

This reuse lasts for the lifetime of that Node.js process. If the server restarts, it loads the model again from its cache.

### 6.2 What does `pipeline()` do?

```javascript
extractor = await pipeline(
    "feature-extraction",
    "sentence-transformers/all-MiniLM-L6-v2"
);
```

- `"feature-extraction"` selects the task of producing vector representations.
- The model identifier tells Transformers.js which pretrained model to load.
- `await` waits for the model to finish loading.

### 6.3 What do `pooling` and `normalize` mean?

```javascript
{
    pooling: "mean",
    normalize: true
}
```

- `pooling: "mean"` combines the model's token-level representations into one vector for the input text.
- `normalize: true` scales the resulting vector to unit length. This is useful when comparing vectors with cosine similarity.

### 6.4 Why use `tolist()`?

Transformers.js returns a tensor-like output. `tolist()` converts it into ordinary JavaScript arrays, which are convenient to inspect and store in MongoDB.

For a single input, the returned tensor has a batch dimension, so `[0]` selects the first (and only) vector:

```javascript
const embedding = output.tolist()[0];
```

For multiple inputs, the result is an array of vectors:

```javascript
const embeddings = output.tolist();
```

The order of the output vectors corresponds to the order of the input texts.

## 7. Testing the model independently

Before connecting embeddings to PDF uploads, the model was tested with a sample sentence.

File: `testEmbedding.js`

```javascript
const { generateEmbedding } = require("./services/embeddingService");

const testEmbedding = async () => {
    const text = "Artificial Intelligence is transforming technology.";

    const embedding = await generateEmbedding(text);

    console.log("Embedding:", embedding);
    console.log("Total dimensions:", embedding.length);
};

testEmbedding();
```

Run from the backend directory:

```bash
node testEmbedding.js
```

Expected check:

```text
Total dimensions: 384
```

The actual vector values will vary from the illustrative values in examples.

The multiple-input function was also tested with three sentences. The expected checks were:

```text
Total embeddings: 3
Chunk 1: 384
Chunk 2: 384
Chunk 3: 384
```

## 8. How PDF chunks become embeddings

The existing `chunkText()` service receives the extracted PDF pages and returns an array of chunk objects.

Example output:

```javascript
const chunks = [
    {
        pageNumber: 1,
        chunkText: "Artificial Intelligence is..."
    },
    {
        pageNumber: 1,
        chunkText: "Machine learning is..."
    },
    {
        pageNumber: 2,
        chunkText: "Neural networks are..."
    }
];
```

The embedding model only needs the text, not the page number or document ID.

Extract the text from each chunk:

```javascript
const texts = chunks.map((chunk) => chunk.chunkText);
```

This produces:

```javascript
[
    "Artificial Intelligence is...",
    "Machine learning is...",
    "Neural networks are..."
]
```

Generate vectors:

```javascript
const embeddings = await generateEmbeddings(texts);
```

Conceptually, the relationship is:

| Input text   | Corresponding output             |
| ------------ | -------------------------------- |
| `texts[0]` | `embeddings[0]` — 384 numbers |
| `texts[1]` | `embeddings[1]` — 384 numbers |
| `texts[2]` | `embeddings[2]` — 384 numbers |

The input/output order is important because each vector must be saved with the chunk from which it was generated.

## 9. MongoDB models and what each collection stores

SigmaGPT uses two separate collections for PDF metadata and chunk data.

### 9.1 `Documents` collection

The `Document` model stores information about the uploaded PDF, such as:

- `userId`
- `originalName`
- `filename`
- `filePath`
- `fileSize`
- `uploadedAt`

It stores the PDF's metadata, not the embedding vector for every chunk.

### 9.2 `DocumentChunks` collection

The `DocumentChunk` model stores each chunk and its embedding.

The schema created for this project contains:

```javascript
const documentChunkSchema = new mongoose.Schema({
    documentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Document",
        required: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    pageNumber: {
        type: Number,
        required: true
    },
    chunkIndex: {
        type: Number,
        required: true
    },
    chunkText: {
        type: String,
        required: true
    },
    embedding: {
        type: [Number],
        required: true
    }
}, { timestamps: true });

const DocumentChunk = mongoose.model("DocumentChunk", documentChunkSchema);

module.exports = DocumentChunk;
```

The fields mean:

| Field          | Purpose                                                       |
| -------------- | ------------------------------------------------------------- |
| `documentId` | Identifies the PDF this chunk belongs to                      |
| `userId`     | Identifies the owner; useful for filtering and access control |
| `pageNumber` | Original PDF page number                                      |
| `chunkIndex` | Position of the chunk in the generated chunk array            |
| `chunkText`  | Original extracted text for retrieval and AI context          |
| `embedding`  | Numerical vector for similarity comparison                    |

The `DocumentChunk` variable is the Mongoose model imported from `models/documentChunks.js`. `chunkDocuments` (lowercase plural) is the JavaScript array of records prepared for insertion. They are not the same thing.

## 10. Associating chunks with their embeddings

After the PDF metadata has been saved, `newDocument._id` is available. That ID connects every chunk back to its parent PDF.

The route prepares each MongoDB record using the same array index for the chunk and its embedding:

```javascript
const chunkDocuments = chunks.map((chunk, index) => ({
    documentId: newDocument._id,
    userId: req.userId,
    pageNumber: chunk.pageNumber,
    chunkIndex: index,
    chunkText: chunk.chunkText,
    embedding: embeddings[index]
}));
```

For example:

- `chunks[0]` is saved with `embeddings[0]`.
- `chunks[1]` is saved with `embeddings[1]`.
- `chunks[2]` is saved with `embeddings[2]`.

This is why preserving the order of both arrays matters.

## 11. Saving all chunk records

The route uses:

```javascript
await DocumentChunk.insertMany(chunkDocuments);
```

Explanation:

- `DocumentChunk` is the Mongoose model.
- `insertMany()` is a Mongoose model method that inserts multiple records.
- `chunkDocuments` is the array of records to insert.
- `await` waits for MongoDB to finish the insertion.

If the PDF produces 25 chunks, this operation attempts to insert 25 records into the `DocumentChunks` collection.

## 12. Complete upload-to-storage architecture

This is the current intended flow in SigmaGPT:

```text
                  USER UPLOADS PDF
                         |
                         v
                 Express upload route
                         |
                         v
                  PDF extraction
                   (pdfService)
                         |
                         v
                  Extracted pages
                         |
                         v
                    Chunking
                   (chunkText)
                         |
                         v
                  Array of chunks
                         |
              +----------+----------+
              |                     |
              v                     v
       Save PDF metadata       Extract chunk text
         in Documents          using map()
              |                     |
              v                     v
        newDocument._id       Generate embeddings
                              (embeddingService)
                                      |
                                      v
                              Array of 384-number
                                   vectors
                                      |
                                      v
                         Match by the same array index
                                      |
                                      v
                          Prepare chunkDocuments
                                      |
                                      v
                        DocumentChunk.insertMany()
                                      |
                                      v
                         DocumentChunks collection
```

### Why save metadata before chunk records?

Saving the parent `Document` first gives the application its MongoDB `_id`. That ID is then stored as `documentId` in every chunk record.

The parent ID establishes the relationship:

```text
Document
  _id: ABC123
      |
      +---- DocumentChunk (documentId: ABC123, chunkIndex: 0)
      |
      +---- DocumentChunk (documentId: ABC123, chunkIndex: 1)
      |
      +---- DocumentChunk (documentId: ABC123, chunkIndex: 2)
```

## 13. Important error-handling note

The upload route currently writes to two MongoDB collections and saves a PDF file on disk. These operations are not automatically one atomic transaction.

Consider this failure:

1. The PDF file is uploaded.
2. The `Document` metadata is saved.
3. Embeddings are generated.
4. `DocumentChunk.insertMany()` fails.

If this happens, the application could be left with PDF metadata but no chunk records.

Before treating the upload route as production-ready, improve cleanup so a failure removes any partially created chunk records, the parent metadata record, and the uploaded file as appropriate. For stronger database consistency, consider a MongoDB transaction when the deployment uses a transaction-capable replica set.

Also consider:

- Rejecting an empty chunk array before calling the embedding model.
- Checking that the number of embeddings equals the number of chunks.
- Processing very large PDFs in smaller batches to limit memory use.
- Avoiding duplicate chunk records if an upload is retried.

## 14. What happens after deployment?

The model is executed by the backend, not by each user's browser.

```text
User's browser
      |
      v
Hosted SigmaGPT backend
      |
      +---- Transformers.js
      |          |
      |          v
      |    MiniLM model runs
      |
      +---- MongoDB Atlas
      |
      +---- OpenRouter chat API
```

Users do not need to install Transformers.js or download the model.

The deployed backend must be able to download the model files on first startup, or the model files must be included in/deployed with the service. The host must also provide sufficient RAM, CPU and storage. Check the hosting provider's limits before deployment.

## 15. Current progress checklist

| Task                                        | Status                                       |
| ------------------------------------------- | -------------------------------------------- |
| Install Transformers.js                     | Completed                                    |
| Select `all-MiniLM-L6-v2`                 | Completed                                    |
| Create `embeddingService.js`              | Completed                                    |
| Load and reuse the model                    | Completed                                    |
| Generate one embedding                      | Tested — 384 dimensions                     |
| Generate multiple embeddings                | Tested — three vectors, each 384 dimensions |
| Import embedding service into upload route  | Added                                        |
| Generate embeddings for PDF chunks          | Added                                        |
| Prepare chunk records with matching vectors | Added                                        |
| Save chunk records using `insertMany()`   | Added; verify with a real PDF upload         |
| Verify both MongoDB collections             | Next testing task                            |
| Add robust cleanup for partial failures     | Pending                                      |
| Embed user questions                        | Pending                                      |
| Implement cosine similarity search          | Pending                                      |
| Retrieve relevant chunks                    | Pending                                      |
| Send retrieved context to OpenRouter        | Pending                                      |

## 16. Important concepts for interviews

**Q: What is an embedding?**
An embedding is a numerical vector representing text in a way that allows semantic comparison.

**Q: Why did you use an embedding model in your RAG system?**
To represent PDF chunks and user questions as vectors, allowing the system to retrieve passages based on meaning rather than relying only on exact keyword matches.

**Q: Why store both chunk text and its embedding?**
The embedding is used for similarity comparison. The original text is needed to provide readable context to the generative AI model.

**Q: Why use the same model for PDF chunks and questions?**
Both vectors need to be produced in the same embedding space so their similarity can be meaningfully compared.

**Q: Why 384 dimensions?**
That is the output dimensionality of the selected `all-MiniLM-L6-v2` model.

**Q: Why store `documentId` in every chunk?**
It connects each chunk to its parent PDF and allows the application to retrieve chunks belonging to a selected document.

**Q: What does `insertMany()` do?**
It inserts multiple chunk records into MongoDB using the Mongoose model.

**Q: Does the embedding model generate the final answer?**
No. The embedding model creates vectors. The generative AI model (OpenRouter chat model in SigmaGPT) generates the final response using the retrieved text.

## 17. What comes next: question embedding and similarity search

When a user asks a question about the selected PDF, SigmaGPT will:

1. Receive the user's question in the backend.
2. Generate an embedding for the question using the same `generateEmbedding()` function.
3. Retrieve stored chunks belonging to the authenticated user and selected PDF.
4. Compare the question vector with each chunk vector using cosine similarity.
5. Rank the chunks by similarity and select the most relevant ones.
6. Send the original text of those chunks, along with the user's question, to the OpenRouter chat model.
7. Return the generated answer to the frontend.

```text
User question
      |
      v
generateEmbedding(question)
      |
      v
Question vector (384 dimensions)
      |
      v
Compare with stored chunk vectors
      |
      v
Cosine similarity and ranking
      |
      v
Top relevant chunk text
      |
      v
Question + retrieved context
      |
      v
OpenRouter chat model
      |
      v
Answer shown to user
```

**Key distinction:** Embeddings help SigmaGPT find relevant information. The chat model uses that retrieved information to write the answer.
"""

path = Path("/mnt/data/SigmaGPT_Embedding_Generation_and_Storage_Notes.md")
path.write_text(content, encoding="utf-8")
print(f"Created: {path}")
