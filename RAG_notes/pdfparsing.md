
# PDF Text Extraction – pdfService.js

## 1. Purpose

The `pdfService.js` file extracts text from uploaded PDF files using the `pdf-parse` npm package.

It returns:

- Total number of pages.
- Complete extracted text.
- Page-wise extracted text with page numbers.

## 2. Modules Used

- **pdf-parse:** Extracts text from PDF documents using the `PDFParse` class.
- **fs (File System):** Built-in Node.js module used to read the uploaded PDF from local storage.

## 3. Working Process

1. **Input:** The function receives the PDF file path from Multer (`req.file.path`).
2. **Read File:** `fs.readFileSync()` reads the PDF as binary data (Buffer).
3. **Create Parser:** `new PDFParse({ data })` initializes the PDF parser.
4. **Extract Text:** `parser.getText()` extracts the document's text asynchronously.
5. **Format Output:** The extracted information is organized into total pages, complete text, and page-wise text.
6. **Cleanup:** `parser.destroy()` releases parser resources.

## 4. Error Handling

- `try`: Executes the PDF extraction process.
- `catch`: Handles errors such as corrupted or unreadable PDFs.
- `finally`: Ensures parser resources are released, even if extraction fails.

## 5. Output Structure

The function returns an object containing:

| Property       | Description                                  |
| -------------- | -------------------------------------------- |
| `totalPages` | Total pages in the PDF                       |
| `text`       | Complete extracted text                      |
| `pages`      | Array containing individual page information |
| `pageNumber` | Page number                                  |
| `text`       | Extracted text of that page                  |

## 6. Importance in RAG

PDF text extraction is the first processing stage of our RAG system.

The extracted text will later be:

- Divided into smaller chunks.
- Converted into numerical vectors (embeddings).
- Stored for similarity-based retrieval.
- Used as context when generating AI responses.

**Note:** Page-wise extraction helps maintain page references, allowing the system to identify the source page of retrieved information.
