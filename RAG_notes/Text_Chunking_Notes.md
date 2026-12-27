# Text Chunking in RAG --- Detailed Notes

## 1. Where Chunking Fits in SigmaGPT

SigmaGPT lets a user upload a PDF and ask questions using that PDF as
the reference. This is a Retrieval-Augmented Generation (RAG) workflow.

The upload pipeline is:

``` text
User uploads PDF
       |
       v
Backend receives PDF (Multer)
       |
       v
PDF validation and text extraction
       |
       v
Extracted text is separated page by page
       |
       v
Text chunking
       |
       v
Generate an embedding for each chunk
       |
       v
Save chunk text + metadata + embedding in MongoDB
```

When the user asks a question:

``` text
User asks a question
       |
       v
Generate an embedding for the question
       |
       v
Compare question vector with stored chunk vectors
       |
       v
Retrieve the most relevant chunks
       |
       v
Send question + retrieved text to the generative AI model
       |
       v
Return an answer grounded in the PDF
```

**Important:** Chunking is a preprocessing step. It divides extracted
text into smaller pieces. Chunking itself does not understand the
question, generate embeddings, search the database, or generate an
answer.

------------------------------------------------------------------------

## 2. What Is Text Chunking?

Text chunking means dividing a large body of text into smaller,
manageable sections called **chunks**.

For example, imagine one PDF page contains 2,500 characters. Instead of
treating the entire page as one large piece, we can divide it into
smaller pieces of around 1,000 characters.

``` text
Original page: 2,500 characters

Chunk 1: characters 0–999
Chunk 2: characters 1000–1999
Chunk 3: characters 2000–2499
```

In a RAG system, each chunk is later converted into an embedding. When a
user asks a question, the system can compare the question's embedding
with the embeddings of individual chunks and retrieve the most relevant
text.

### Why do we need chunking?

1.  **Better retrieval:** A small, focused section can match a question
    more accurately than an entire long document.
2.  **Manageable input:** Very large documents may be too long to send
    directly to an embedding model or language model.
3.  **Relevant context:** The AI can receive only the useful parts of
    the document instead of the entire PDF.
4.  **More precise answers:** Smaller sections help the retrieval system
    identify the specific passage related to a question.

------------------------------------------------------------------------

## 3. Why Not Use One Whole PDF Page as One Chunk?

PDF pages do not contain equal amounts of text.

For example:

-   Page 1 might contain only 200 characters.
-   Page 2 might contain 3,000 characters.
-   Page 3 might contain 900 characters.

If each page becomes one chunk, chunk sizes will vary considerably. A
very large page may contain several unrelated topics, while a short page
may contain too little context.

Using a target chunk size gives us more control over the amount of text
represented by each chunk.

**Design used in the current SigmaGPT implementation:** process each
extracted page independently and divide its text into chunks of
approximately 1,000 characters.

This is a simple character-based strategy. It is a good starting point
for learning and testing, though production systems may use token-based
or structure-aware chunking.

------------------------------------------------------------------------

## 4. Chunk Size

**Chunk size** is the target amount of text placed into one chunk.

Current starter setting:

``` js
const chunkSize = 1000;
```

This means the chunking function tries to put up to 1,000 characters
into each chunk.

### What happens if chunk size is too large?

-   A chunk may contain multiple topics.
-   Retrieval may return more unrelated text.
-   The relevant passage may be mixed with unnecessary information.

### What happens if chunk size is too small?

-   A sentence or explanation may get split across multiple chunks.
-   Important context may be separated.
-   The system may retrieve only part of an explanation.

There is no universally perfect chunk size. It depends on the document
type, embedding model, retrieval method, and question style.

**Remember:** The current value of 1,000 is a starting configuration,
not a universal rule.

------------------------------------------------------------------------

## 5. Chunk Overlap

Chunk overlap means repeating a small part of the previous chunk at the
beginning of the next chunk.

Why is it useful?

Suppose a meaningful explanation begins near the end of one chunk and
continues into the next. Without overlap, the boundary may separate
related information.

Example:

``` text
Chunk 1: characters 0–999
Chunk 2: characters 850–1849
Chunk 3: characters 1700–2699
```

Here, 150 characters are repeated between consecutive chunks.

``` text
Chunk 1: [-------------------- 1000 characters --------------------]
Chunk 2:                          [-------------------- 1000 characters --------------------]
                                    <--- 150 repeated characters --->
```

Current starter setting:

``` js
const overlap = 150;
```

### Why use overlap?

-   Helps preserve context near chunk boundaries.
-   Reduces the chance of separating a related sentence or explanation
    completely.
-   Gives retrieval a better chance of finding useful surrounding text.

### What if overlap is too high?

-   More repeated text is stored.
-   More embeddings need to be generated.
-   Storage and processing costs increase.
-   Retrieval may return several highly repetitive chunks.

### What if overlap is zero?

-   There is no repeated context between chunks.
-   A sentence or explanation split at a boundary may be harder to
    retrieve as a complete idea.

------------------------------------------------------------------------

## 6. How the Chunking Loop Works

The current implementation:

``` js
const chunkText = (pages) => {
    const chunkSize = 1000;
    const overlap = 150;
    const chunks = [];

    for (let page of pages) {
        const text = page.text;
        let start = 0;

        while (start < text.length) {
            const end = Math.min(start + chunkSize, text.length);
            const chunk = text.substring(start, end);

            chunks.push({
                pageNumber: page.pageNumber,
                chunkText: chunk
            });

            if (end === text.length) {
                break;
            }

            start = end - overlap;
        }
    }

    return chunks;
};

module.exports = chunkText;
```

### Step-by-step explanation

1.  `chunkSize` defines the target maximum number of characters in a
    chunk.
2.  `overlap` defines how many characters are repeated between
    consecutive chunks.
3.  `chunks` is an array that will contain all generated chunks from all
    pages.
4.  The `for...of` loop processes one page at a time.
5.  `text` stores the extracted text of the current page.
6.  `start` represents the starting character position of the next
    chunk. It begins at zero for every page.
7.  `end` calculates the ending position. `Math.min()` prevents the end
    position from going beyond the page's text length.
8.  `substring(start, end)` extracts the current chunk.
9.  The chunk object is pushed into the array with its `pageNumber` and
    `chunkText`.
10. If `end === text.length`, the page has been fully processed, so the
    loop stops for that page.
11. Otherwise, `start = end - overlap` moves the next starting position
    backwards by the overlap amount.
12. After all pages are processed, the function returns the complete
    `chunks` array.

### Why use `Math.min()`?

Consider a page containing 2,500 characters.

For the last chunk, the calculated end might be greater than 2,500.
`Math.min(start + chunkSize, text.length)` ensures that the end position
never exceeds the actual text length.

### Why check `end === text.length`?

After the final chunk has been created, there is no remaining text to
process. The `break` prevents the loop from creating another unnecessary
chunk.

### Why reset `start` for every page?

The `start = 0` statement is inside the page loop. Therefore, every new
page starts chunking from its first character.

This implementation does **not** carry overlap from one PDF page to the
next. Each page is chunked independently.

------------------------------------------------------------------------

## 7. Dry Run: Understanding Chunk Size and Overlap

Assume:

``` text
Page text length = 2,500 characters
Chunk size       = 1,000 characters
Overlap          = 150 characters
```

  Chunk     Start position   End position   Length
  ------- ---------------- -------------- --------
  1                      0           1000     1000
  2                    850           1850     1000
  3                   1700           2500      800

Explanation:

-   Chunk 1 takes characters 0 to 999.
-   The next start becomes `1000 - 150 = 850`.
-   Chunk 2 takes characters 850 to 1849.
-   The next start becomes `1850 - 150 = 1700`.
-   Chunk 3 takes the remaining characters from 1700 to 2499.

The final chunk is shorter because the page has no more text.

**Note about JavaScript indexes:** `substring(start, end)` includes the
character at `start` but excludes the character at `end`. Thus, a range
from 0 to 1000 contains 1,000 characters.

------------------------------------------------------------------------

## 8. Why Keep the Page Number?

Each chunk stores its source page number:

``` js
{
    pageNumber: page.pageNumber,
    chunkText: chunk
}
```

This metadata is useful because:

-   The system can tell the user which PDF page supports an answer.
-   The application can display source references.
-   Developers can debug retrieval results.
-   Chunks can be traced back to their original location in the PDF.

A chunk should not be stored as plain text alone. Keep useful metadata
such as document ID, user ID, page number, and chunk index.

------------------------------------------------------------------------

## 9. Chunking and MongoDB Architecture

SigmaGPT uses two separate collections for document metadata and chunk
data.

### Documents collection

The `Documents` collection stores information about the uploaded PDF:

``` text
Document
├── _id
├── userId
├── originalName
├── filename
├── filePath
├── fileSize
└── uploadedAt
```

It describes the uploaded file. It does not need to store every chunk's
text and embedding.

### DocumentChunks collection

The `DocumentChunks` collection stores the smaller text sections and
their embeddings:

``` text
DocumentChunk
├── _id
├── documentId
├── userId
├── pageNumber
├── chunkIndex
├── chunkText
├── embedding
└── timestamps
```

What each field means:

-   `documentId`: identifies the PDF to which the chunk belongs.
-   `userId`: identifies the owner. Storing it on each chunk makes
    user-specific filtering convenient.
-   `pageNumber`: identifies the original PDF page.
-   `chunkIndex`: identifies the chunk's position in the document or
    processing sequence.
-   `chunkText`: stores the original text. This is the text that can
    later be supplied to the generative AI model.
-   `embedding`: stores the numerical vector generated from that chunk's
    text.

### Relationship

``` text
Documents collection
       |
       | one document can have many chunks
       v
DocumentChunks collection
       |
       | documentId
       v
The original PDF document
```

The `documentId` links every chunk to its source document.

**Important:** Creating a Mongoose schema does not automatically save
data. The current chunking function only creates an array in memory. The
chunks are not stored in MongoDB until the upload route explicitly
creates and saves `DocumentChunk` records.

------------------------------------------------------------------------

## 10. Current SigmaGPT Upload Flow: What Is Done and What Is Pending?

### Completed

1.  User uploads a PDF from the chat interface.
2.  Backend receives the file using Multer.
3.  The PDF extraction service extracts page-wise text.
4.  The backend rejects invalid PDFs and PDFs with no extractable text.
5.  `chunkText()` divides the extracted page text into smaller chunks.
6.  The upload route currently logs the number of generated chunks.
7.  The `DocumentChunks` Mongoose schema has been created.

### Still pending

1.  Generate an embedding for every chunk.
2.  Add `documentId`, `userId`, and `chunkIndex` to each chunk record.
3.  Save the chunk text and embedding in MongoDB.
4.  Embed the user's question using the same embedding model.
5.  Compare the question embedding with stored chunk embeddings.
6.  Retrieve the most relevant chunks from the selected PDF.
7.  Send the retrieved chunk text and user's question to the generative
    AI model.

**Do not confuse these stages:** chunking creates text sections;
embedding converts text sections into vectors; storing persists the
data; retrieval finds relevant sections.

------------------------------------------------------------------------

## 11. Important Design Notes and Limitations

### A. Character-based vs token-based chunking

The current function uses JavaScript string length, so
`chunkSize = 1000` means approximately 1,000 JavaScript string
units/characters for ordinary English text. It does not mean 1,000 model
tokens.

Models process text using tokens. Token counts do not map exactly to
character counts. A later improvement could use a tokenizer and define
chunk size in tokens.

### B. Page-wise chunking

The current implementation processes every page separately. It does not
combine the end of one page with the beginning of another.

Advantages: - Simple implementation. - Easy to retain page references. -
Prevents a chunk from spanning two pages.

Trade-off: - A sentence split by a PDF page break will remain split
across two pages.

### C. Character boundaries

The current implementation can split in the middle of a word or sentence
because it uses fixed character positions.

A future improvement could split by paragraphs or sentences while
keeping a target size. That is called structure-aware chunking.

### D. Empty pages

A page with an empty text string produces no chunks because the `while`
loop does not run.

### E. Very short pages

A page shorter than the chunk size produces one chunk containing the
whole page text.

### F. Chunk size and overlap need testing

Do not assume 1,000 characters and 150 overlap are optimal for every
PDF. Test with different document types and questions. Observe whether
retrieved chunks contain enough context and avoid unnecessary
repetition.

### G. Keep original text

Embeddings are numerical representations used for similarity comparison.
They do not replace the original chunk text. Store both: - `chunkText`
for readable context and final AI prompts. - `embedding` for vector
similarity search.

------------------------------------------------------------------------

## 12. Testing the Chunking Function

A simple test can use sample pages without uploading a real PDF:

``` js
const chunkText = require("./services/chunkText");

const pages = [
    { pageNumber: 1, text: "A".repeat(2500) },
    { pageNumber: 2, text: "B".repeat(1500) }
];

const chunks = chunkText(pages);

console.log("Total chunks:", chunks.length);

chunks.forEach((chunk, index) => {
    console.log(`\nChunk ${index + 1}`);
    console.log("Page Number:", chunk.pageNumber);
    console.log("Chunk Length:", chunk.chunkText.length);
    console.log("First 10 characters:", chunk.chunkText.substring(0, 10));
});
```

Expected result:

-   Page 1 creates 3 chunks: 1,000, 1,000, and 800 characters.
-   Page 2 creates 2 chunks: 1,000 and 650 characters.
-   Total: 5 chunks.

To verify overlap between the first two chunks:

``` js
console.log(
    chunks[0].chunkText.slice(-150) ===
    chunks[1].chunkText.slice(0, 150)
);
```

For this test data, the result should be `true`.

------------------------------------------------------------------------

## 13. Interview Explanation

**What is chunking in RAG?**

Chunking is the process of dividing a large document into smaller text
sections. Each section is converted into an embedding and stored with
its metadata. When a user asks a question, the system compares the
question embedding with the stored chunk embeddings and retrieves
relevant sections. This allows the AI model to answer using focused
context instead of processing the entire document.

**Why did you use overlap?**

Overlap preserves some context between consecutive chunks. If a sentence
or explanation is split near a chunk boundary, the repeated text helps
the retrieval system find a more complete passage.

**Why store page numbers?**

Page numbers allow the application to trace a retrieved chunk back to
its source page and show document references to the user.

**Why store chunks separately from document metadata?**

A single PDF can produce many chunks. Keeping file metadata in the
`Documents` collection and text/vector records in `DocumentChunks` keeps
the data organized and makes chunk-level retrieval easier.

------------------------------------------------------------------------

## 14. Quick Revision

  Term                 Meaning
  -------------------- -------------------------------------------------
  Chunk                A smaller section of extracted document text
  Chunk size           Target maximum amount of text in one chunk
  Overlap              Text repeated between consecutive chunks
  Page-wise chunking   Chunking each PDF page independently
  `pageNumber`         Original PDF page associated with a chunk
  `chunkIndex`         Position of a chunk in the document
  `documentId`         Reference linking a chunk to its PDF
  `chunkText`          Original readable text stored for later context
  Embedding            Numerical vector representing text
  Retrieval            Finding chunks relevant to a user's question

### The key idea to remember

**PDF → Extract text → Chunk text → Generate embeddings → Store chunks →
Retrieve relevant chunks → Generate answer.**

Chunking prepares the document for retrieval. It does not perform
retrieval by itself.
