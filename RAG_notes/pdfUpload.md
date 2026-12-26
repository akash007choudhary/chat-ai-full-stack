
# SigmaGPT – PDF Upload System

## 1. Objective

The objective was to implement a PDF upload feature in SigmaGPT that allows authenticated users to upload PDF documents through the chat interface.

These uploaded PDFs will later be used as references for answering user questions using **Retrieval-Augmented Generation (RAG)**.

### Expected Workflow

1. User selects a PDF.
2. Frontend validates the selected file.
3. Frontend sends the PDF to the backend.
4. Backend authenticates the user.
5. Multer receives and stores the PDF.
6. MongoDB stores the document metadata.
7. Later, the PDF will be processed for RAG.

---

# 2. Overall Architecture

```text
                React Frontend
                      |
                      |
                Select PDF
                      |
                      v
              DocumentUpload.jsx
                      |
                      |
               FormData Request
                      |
                      v
          POST /api/documents/upload
                      |
                      v
               Auth Middleware
                      |
                      v
              Multer Middleware
                      |
                      |
               Validate PDF
                      |
                      v
              Save PDF Locally
                      |
                      v
             documents.js Route
                      |
                      v
                MongoDB Atlas
                      |
                      v
             Save PDF Metadata
```

---

# 3. Frontend Implementation

### File: `DocumentUpload.jsx`

This component handles PDF selection, validation and uploading.

### A. State Management

```jsx
const [file, setFile] = useState(null);
const [loading, setLoading] = useState(false);
const [message, setMessage] = useState("");
const [isDragging, setIsDragging] = useState(false);

const fileInputRef = useRef(null);
```

**Purpose of each state:**

| State            | Purpose                                                      |
| ---------------- | ------------------------------------------------------------ |
| `file`         | Stores the selected PDF file object.                         |
| `loading`      | Indicates whether the PDF is being uploaded.                 |
| `message`      | Displays success or error messages.                          |
| `isDragging`   | Tracks whether a file is being dragged over the upload area. |
| `fileInputRef` | Provides direct access to the HTML file input element.       |

### B. PDF Validation

```jsx
const handleFile = (selectedFile) => {
    setMessage("");

    if (!selectedFile) return;

    if (selectedFile.type !== "application/pdf") {
        setMessage("Only PDF files are allowed!");
        return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
        setMessage("File size must be below 10 MB!");
        return;
    }

    setFile(selectedFile);
};
```

**Explanation:**

- Checks whether a file was selected.
- Validates the MIME type.
- Ensures the file size does not exceed 10 MB.
- Stores the valid file in React state.

Calculation:

```javascript
10 * 1024 * 1024
```

This represents 10 MB in bytes.

Note: Frontend validation improves user experience, but backend validation is also necessary because frontend checks can be bypassed.

### C. Normal File Selection

```jsx
const handleFileChange = (e) => {
    handleFile(e.target.files[0]);
};
```

**Explanation:**

- `e.target.files` contains the selected files.
- `[0]` selects only the first file.
- The selected file is passed to `handleFile()` for validation.

We use only one PDF at a time.

### D. Drag and Drop Functionality

**Drag Over:**

```jsx
const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
};
```

`preventDefault()` prevents the browser's default drag-and-drop behaviour.

**Drag Leave:**

```jsx
const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
};
```

Resets the dragging state when the file leaves the upload area.

**File Drop:**

```jsx
const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);

    const droppedFile = e.dataTransfer.files[0];

    handleFile(droppedFile);
};
```

`e.dataTransfer.files` contains the files dropped by the user.

We select the first file and pass it to our existing validation function.

### E. Uploading PDF to Backend

```jsx
const handleUpload = async () => {
    if (!file) {
        setMessage("Please select a PDF first!");
        return;
    }

    setLoading(true);
    setMessage("");

    try {
        const formData = new FormData();

        formData.append("document", file);

        const response = await fetch(
            "http://localhost:3000/api/documents/upload",
            {
                method: "POST",
                credentials: "include",
                body: formData,
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Upload failed");
        }

        setMessage("PDF uploaded successfully!");
        setFile(null);

        fileInputRef.current.value = "";

    } catch (error) {
        setMessage(error.message);

    } finally {
        setLoading(false);
    }
};
```

### Important Concepts

**1. FormData**

```javascript
const formData = new FormData();
formData.append("document", file);
```

FormData is used to send files and other form fields to the backend.

We use `"document"` as the field name.

This must match the Multer configuration:

```javascript
upload.single("document")
```

**2. Why not JSON?**

PDF files are binary files. We use `multipart/form-data` instead of sending them as ordinary JSON.

**3. Why credentials: include?**

```javascript
credentials: "include"
```

This allows the browser to include authentication cookies with the request.

Our backend uses cookie-based JWT authentication.

**4. Why not manually set Content-Type?**

We do not manually set:

```javascript
"Content-Type": "multipart/form-data"
```

The browser automatically sets the correct Content-Type and multipart boundary when using FormData.

**5. Loading State**

```javascript
setLoading(true);
```

Prevents confusion during uploading and disables the upload button.

**6. Finally Block**

```javascript
finally {
    setLoading(false);
}
```

Runs whether the upload succeeds or fails.

---

# 4. Backend Implementation

## A. Document Upload Route

### File: `routes/documents.js`

Our backend exposes:

```text
POST /api/documents/upload
```

Implementation:

```javascript
const express = require("express");
const router = express.Router();

const upload = require("../middleware/multer");
const auth = require("../middleware/auth");
const Document = require("../models/documents");

router.post("/upload", auth, upload.single("document"), async (req, res) => {
    try {

        if (!req.file) {
            return res.status(400).json({
                message: "Please upload a PDF"
            });
        }

        const newDocument = new Document({
            userId: req.userId,
            originalName: req.file.originalname,
            filename: req.file.filename,
            filePath: req.file.path,
            fileSize: req.file.size
        });

        await newDocument.save();

        res.status(201).json({
            message: "PDF uploaded successfully",
            document: newDocument
        });

    } catch (err) {

        res.status(500).json({
            message: "Error uploading PDF",
            error: err.message
        });

    }
});
```

### Understanding Middleware Execution

```javascript
router.post(
    "/upload",
    auth,
    upload.single("document"),
    async (req, res) => {}
);
```

The middleware executes in this order:

**1. Authentication Middleware**

```javascript
auth
```

Checks whether the user is authenticated.

Our JWT authentication middleware:

- Reads the token from the request cookie.
- Verifies the token using `JWT_SECRET`.
- Extracts the user ID.
- Stores it inside:

```javascript
req.userId = decoded.userId;
```

- Calls `next()` to continue.

If authentication fails, the request is rejected.

**2. Multer Middleware**

```javascript
upload.single("document")
```

Receives one uploaded file.

The field name `"document"` must match the FormData field name used in React.

After successful processing, Multer makes file information available through:

```javascript
req.file
```

**3. Route Handler**

The route handler receives the uploaded file and saves its metadata in MongoDB.

### Understanding req.file

Multer provides information such as:

```javascript
req.file.originalname
req.file.filename
req.file.path
req.file.size
req.file.mimetype
```

| Property         | Meaning                             |
| ---------------- | ----------------------------------- |
| `originalname` | Original name of the uploaded file. |
| `filename`     | Name assigned by Multer.            |
| `path`         | Location where the file is stored.  |
| `size`         | File size in bytes.                 |
| `mimetype`     | File MIME type.                     |

---

# 5. Multer Configuration

### File: `middleware/multer.js`

Multer is a Node.js middleware used to handle `multipart/form-data`, especially file uploads.

We configured Multer to store uploaded PDFs locally.

### A. Importing Packages

```javascript
const multer = require("multer");
const path = require("path");
```

- `multer`: Handles file uploads.
- `path`: Helps work with file paths and extensions.

### B. Disk Storage Configuration

```javascript
const storage = multer.diskStorage({

    destination: function (req, file, cb) {
        cb(null, "uploads/");
    },

    filename: function (req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname));
    }

});
```

**1. destination()**

Determines where the uploaded file will be saved.

```javascript
cb(null, "uploads/");
```

- First argument: Error.
- Second argument: Destination folder.

**2. filename()**

Determines the filename used to save the uploaded file.

```javascript
Date.now() + path.extname(file.originalname)
```

Example:

```text
1766748292.pdf
```

We use timestamps to avoid overwriting files with identical original names.

### C. File Filter

```javascript
const fileFilter = (req, file, cb) => {

    if (file.mimetype === "application/pdf") {
        cb(null, true);
    } else {
        cb(new Error("Only PDF files are allowed!"), false);
    }

};
```

This checks the MIME type.

- `cb(null, true)` → Accept the file.
- `cb(error, false)` → Reject the file.

Note: MIME type validation alone does not prove that a file is a valid PDF. We will also validate the actual PDF during parsing.

### D. File Size Limit

```javascript
const upload = multer({

    storage: storage,

    fileFilter: fileFilter,

    limits: {
        fileSize: 10 * 1024 * 1024
    }

});

module.exports = upload;
```

This prevents uploads larger than 10 MB.

The upload folder must exist before Multer writes files into it.

---

# 6. MongoDB Document Metadata

We created a separate Document model.

### File: `models/documents.js`

The model stores information about uploaded PDFs.

The document structure is conceptually:

```javascript
{
    userId: ObjectId,

    originalName: String,

    filename: String,

    filePath: String,

    fileSize: Number,

    uploadedAt: Date
}
```

### Why do we store metadata?

Suppose multiple users upload PDFs.

We need to identify:

- Who uploaded the PDF?
- What was its original name?
- Where is it stored?
- How large is it?
- When was it uploaded?

The `userId` helps associate each document with its owner.

**Important distinction:**

We are NOT storing the actual PDF binary inside MongoDB.

The actual PDF is stored in:

```text
Backend/uploads/
```

MongoDB stores only its metadata and file location.

---

# 7. Fetching Uploaded Documents

We also implemented an API to fetch documents belonging to the logged-in user.

```javascript
router.get("/", auth, async (req, res) => {

    try {

        const documents = await Document.find({
            userId: req.userId
        }).sort({ uploadedAt: -1 });

        res.status(200).json({
            message: "Documents fetched successfully",
            documents: documents
        });

    } catch (err) {

        res.status(500).json({
            message: "Error fetching documents",
            error: err.message
        });

    }

});
```

Endpoint:

```text
GET /api/documents
```

### Understanding the Query

```javascript
Document.find({
    userId: req.userId
})
```

Fetches only documents belonging to the authenticated user.

```javascript
.sort({ uploadedAt: -1 })
```

Sorts documents by upload date, newest first.

This API will eventually help us display a user's previously uploaded PDFs.

---

# 8. Connecting Routes to Express

### File: `server.js`

We imported the document routes:

```javascript
const documentRoutes = require("./routes/documents");
```

Then mounted them:

```javascript
app.use("/api/documents", documentRoutes);
```

This creates the following endpoints:

| Method | Endpoint                  | Purpose                    |
| ------ | ------------------------- | -------------------------- |
| POST   | `/api/documents/upload` | Upload PDF                 |
| GET    | `/api/documents`        | Fetch user's uploaded PDFs |

The common prefix `/api/documents` is provided by `app.use()`.

---

# 9. Current Folder Structure

Our backend structure:

```text
Backend/
│
├── config/
│   └── passport.js
│
├── middleware/
│   ├── auth.js
│   └── multer.js
│
├── models/
│   ├── documents.js
│   └── threads.js
│
├── routes/
│   ├── auth.js
│   ├── chat.js
│   └── documents.js
│
├── uploads/
│   └── uploaded PDF files
│
├── utils/
│   └── askAI.js
│
├── .env
├── server.js
└── package.json
```

We will add a `services/` folder for PDF extraction.

---

# 10. Local Storage vs Cloud Storage

Currently, PDFs are stored locally.

```text
Backend/
   uploads/
       document1.pdf
       document2.pdf
```

MongoDB stores their metadata.

### Why not directly store PDFs in MongoDB?

MongoDB supports file storage through GridFS, but object storage is generally more suitable for managing uploaded files.

### Future Cloud Storage Architecture

Before deployment, we can move original PDFs to cloud storage.

Possible services:

- AWS S3
- Cloudinary
- Supabase Storage

Our planned division of responsibilities:

| Data                  | Storage               |
| --------------------- | --------------------- |
| Original PDF          | Cloud storage (later) |
| Document metadata     | MongoDB Atlas         |
| Extracted text chunks | MongoDB Atlas         |
| Embeddings            | MongoDB Atlas         |
| Vector Search index   | MongoDB Atlas         |

For now, we will continue using local storage during development.

---

# 11. What Have We Completed?

| Feature                    | Status      |
| -------------------------- | ----------- |
| PDF selection              | Completed   |
| PDF validation in frontend | Completed   |
| Drag and drop              | Completed   |
| Single PDF upload          | Completed   |
| FormData integration       | Completed   |
| Authentication             | Implemented |
| Multer configuration       | Implemented |
| Local PDF storage          | Implemented |
| MongoDB metadata storage   | Implemented |
| Fetch uploaded PDFs        | Implemented |

---

# 12. What Comes Next? – RAG Pipeline

The upload system is only the first stage.

Our next objective is to make the uploaded PDF readable by our application.

### Phase 1: PDF Text Extraction

- Understand PDF structure.
- Text-based vs scanned PDFs.
- Understand PDF parsing.
- Understand OCR.
- Install a PDF parsing library.
- Create `pdfService.js`.
- Extract text page-wise.
- Preserve page numbers.
- Handle empty and corrupted PDFs.

**Expected output:**

```javascript
{
    documentName: "MachineLearning.pdf",

    totalPages: 3,

    pages: [
        {
            pageNumber: 1,
            text: "Introduction to Artificial Intelligence..."
        },
        {
            pageNumber: 2,
            text: "Machine Learning is a subset of AI..."
        },
        {
            pageNumber: 3,
            text: "Deep Learning uses neural networks..."
        }
    ]
}
```

### Phase 2: Text Chunking

Divide extracted text into smaller pieces.

### Phase 3: Embedding Generation

Convert text chunks into numerical vector representations.

### Phase 4: Vector Storage

Store text chunks and embeddings in MongoDB Atlas.

### Phase 5: Retrieval

Find relevant chunks when the user asks a question.

### Phase 6: AI Integration

Send the retrieved text and user question to OpenRouter.

### Final Expected Workflow

```text
             PDF UPLOAD
                  |
                  v
             PDF PARSING
                  |
                  v
             TEXT CHUNKS
                  |
                  v
             EMBEDDINGS
                  |
                  v
           MONGODB ATLAS
                  |
                  |
             USER QUESTION
                  |
                  v
          QUERY EMBEDDING
                  |
                  v
          VECTOR SEARCH
                  |
                  v
        RELEVANT TEXT CHUNKS
                  |
                  v
          OPENROUTER API
                  |
                  v
             AI RESPONSE
```

**Final Goal:** Allow users to upload their own PDF documents and ask SigmaGPT questions based on the content of those documents.
