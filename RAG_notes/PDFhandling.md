
# PDF Upload System – Backend Implementation

## 1. Overview

SigmaGPT includes a PDF upload system that allows authenticated users to upload PDF documents through the frontend.

The backend handles:

- Receiving PDF files from the frontend.
- Validating uploaded files.
- Storing PDF files locally using Multer.
- Saving document information in MongoDB.
- Associating uploaded documents with the authenticated user.
- Protecting upload APIs using JWT authentication.

The uploaded documents will later be used to implement Retrieval-Augmented Generation (RAG), allowing users to ask questions based on their uploaded documents.

**Current implementation:** PDF upload, validation, local file storage, authentication and MongoDB metadata storage.

---

## 2. Backend Technologies

| Technology    | Purpose                                |
| ------------- | -------------------------------------- |
| Node.js       | Backend runtime                        |
| Express.js    | API and routing                        |
| MongoDB       | Stores document information            |
| Mongoose      | MongoDB schema and database operations |
| Multer        | Handles file uploads                   |
| JWT           | User authentication                    |
| Cookie-parser | Reads authentication cookies           |

### Dependency Installation

```bash
npm install multer
```

Other dependencies such as Express, Mongoose, jsonwebtoken and cookie-parser are already used in the backend.

---

## 3. Backend Folder Structure

The PDF upload functionality is divided into separate files to maintain a modular backend structure.

```text
backend/
│
├── middleware/
│   ├── auth.js
│   └── multer.js
│
├── models/
│   └── documents.js
│
├── routes/
│   └── documents.js
│
├── uploads/
│   └── (Uploaded PDF files)
│
├── server.js
│
└── .env
```

**Responsibilities:**

- `auth.js`: Verifies user authentication.
- `multer.js`: Configures file storage and validation.
- `documents.js` (model): Defines the MongoDB document schema.
- `documents.js` (route): Handles PDF upload requests.
- `uploads/`: Stores uploaded PDF files.
- `server.js`: Registers middleware and API routes.

---

## 4. JWT Authentication Middleware

Before allowing a user to upload a document, the backend verifies whether the user is authenticated.

We implemented JWT authentication using HTTP cookies.

### Code – middleware/auth.js

```javascript
const jwt = require("jsonwebtoken");

const auth = (req, res, next) => {

    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({
            message: "Please login first"
        });
    }

    try {

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.userId = decoded.userId;

        next();

    } catch (err) {

        return res.status(401).json({
            message: "Invalid or expired token"
        });

    }
};

module.exports = auth;
```

### How It Works

1. The middleware reads the JWT token from the browser cookie.
2. If the token is missing, the request is rejected.
3. `jwt.verify()` checks whether the token is valid using the secret key stored in the environment variables.
4. After successful verification, the user's ID is extracted from the decoded token.
5. `req.userId` stores the authenticated user's ID.
6. `next()` allows the request to proceed to the next middleware or route handler.

**Why do we use `req.userId`?**

It allows us to associate every uploaded document with the user who uploaded it.

This is important because multiple users can upload their own documents.

---

## 5. Cookie Parser Configuration

Our authentication middleware accesses:

```javascript
req.cookies.token
```

For this to work, Express needs cookie-parser.

### Configuration in server.js

```javascript
const cookieParser = require("cookie-parser");

app.use(cookieParser());
```

This middleware must be registered before the API routes so that incoming cookies are available through `req.cookies`.

---

## 6. Multer Configuration

Multer is a Node.js middleware used for handling `multipart/form-data`.

Since PDF files are binary files, we use Multer instead of sending them as normal JSON.

### Responsibilities

- Receive uploaded PDF files.
- Store files inside the local `uploads/` directory.
- Validate the uploaded file type.
- Restrict the maximum file size to 10 MB.
- Generate and maintain file information.

Our upload configuration uses local disk storage.

**Important:** Multer handles the actual file storage, while MongoDB stores the metadata associated with the uploaded document.

---

## 7. Document Model

After receiving the PDF, we store its information in MongoDB.

We created a separate Mongoose model for documents.

### Code – models/documents.js

```javascript
const mongoose = require("mongoose");

const documentSchema = new mongoose.Schema({

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    originalName: {
        type: String,
        required: true
    },

    filename: {
        type: String,
        required: true
    },

    filePath: {
        type: String,
        required: true
    },

    fileSize: {
        type: Number,
        required: true
    },

    uploadedAt: {
        type: Date,
        default: Date.now
    }

});

const Document = mongoose.model("Document", documentSchema);

module.exports = Document;
```

### Explanation of Fields

| Field            | Purpose                                        |
| ---------------- | ---------------------------------------------- |
| `userId`       | Stores the ID of the user who uploaded the PDF |
| `originalName` | Stores the original PDF filename               |
| `filename`     | Stores the filename generated by Multer        |
| `filePath`     | Stores the local path of the uploaded PDF      |
| `fileSize`     | Stores the size of the uploaded file           |
| `uploadedAt`   | Stores the upload date and time                |

### Why Store Metadata in MongoDB?

We don't store the actual PDF binary data inside this collection.

Instead:

- The actual PDF is stored in the local uploads directory.
- MongoDB stores its filename, location, size and ownership information.

This makes it easier to identify and retrieve documents later.

---

## 8. Document Upload API

We created a separate Express router to handle document-related operations.

### API Endpoint

```http
POST /api/documents/upload
```

### Request Details

| Property          | Value                     |
| ----------------- | ------------------------- |
| Method            | POST                      |
| Endpoint          | `/api/documents/upload` |
| Authentication    | Required                  |
| Content-Type      | `multipart/form-data`   |
| File field name   | `document`              |
| Maximum file size | 10 MB                     |

### Code – routes/documents.js

The upload route connects authentication, Multer and MongoDB.

```javascript
const express = require("express");
const router = express.Router();

const auth = require("../middleware/auth");
const upload = require("../middleware/multer");
const Document = require("../models/documents");

router.post(
    "/upload",
    auth,
    upload.single("document"),
    async (req, res) => {

        try {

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
                message: "Error uploading document"
            });

        }

    }
);

module.exports = router;
```

### Understanding the Middleware Sequence

```javascript
router.post(
    "/upload",
    auth,
    upload.single("document"),
    async (req, res) => {
```

The request passes through three stages:

**1. auth**

Checks whether the user is logged in.

It verifies the JWT token and identifies the user.

**2. upload.single("document")**

Multer receives the uploaded PDF.

- `single()` means we are accepting one file.
- `"document"` is the field name used to identify the uploaded file.

Multer makes the uploaded file information available through:

```javascript
req.file
```

**3. Route Handler**

After authentication and file processing, the route handler:

- Creates a new document object.
- Associates it with `req.userId`.
- Stores the file metadata.
- Saves the information in MongoDB.

Finally, it sends a success response.

---

## 9. Registering the Document Route

The document router must be registered in the main Express application.

### Code – server.js

```javascript
const documentRoutes = require("./routes/documents");

app.use("/api/documents", documentRoutes);
```

This connects our document router to the main backend application.

Since the router contains:

```javascript
router.post("/upload", ...)
```

The complete endpoint becomes:

```http
POST /api/documents/upload
```

---

## 10. Frontend–Backend Communication

The React frontend sends the selected PDF using the Fetch API.

### Frontend Request

```javascript
const formData = new FormData();

formData.append("document", file);

const response = await fetch(
    "http://localhost:3000/api/documents/upload",
    {
        method: "POST",
        credentials: "include",
        body: formData
    }
);
```

### How Communication Works

1. The user selects a PDF.
2. React creates a `FormData` object.
3. The PDF is appended using the field name `document`.
4. A POST request is sent to the backend.
5. `credentials: "include"` sends the authentication cookie.
6. The backend verifies the JWT.
7. Multer receives and stores the PDF.
8. The document metadata is saved in MongoDB.
9. The backend returns a JSON response.
10. The frontend displays the upload status.

**Note:** We do not manually set the Content-Type header because the browser automatically generates the required multipart/form-data header and boundary.

---

## 11. Complete Backend Workflow

```text
             React Frontend
                   |
                   |
             Select PDF
                   |
                   |
             FormData Object
                   |
                   |
              POST Request
                   |
                   |
          /api/documents/upload
                   |
                   |
           Authentication
             (auth.js)
                   |
                   |
            Verify JWT Token
                   |
                   |
            Multer Middleware
             (multer.js)
                   |
                   |
          Validate and Store PDF
                   |
                   |
             uploads/ Folder
                   |
                   |
           Document Route
            (documents.js)
                   |
                   |
          Create Document Object
                   |
                   |
              MongoDB
          (Document Collection)
                   |
                   |
           Success Response
                   |
                   |
             React Frontend
```

---

## 12. Testing the Implementation

We tested the PDF upload functionality through the frontend.

### Successful Upload

When an authenticated user uploads a valid PDF:

- The backend receives the file.
- Multer stores it in the uploads directory.
- MongoDB stores its metadata.
- The frontend displays a success message.

### Authentication Failure

If the user is not authenticated:

```json
{
    "message": "Please login first"
}
```

The backend returns HTTP status `401`.

### Successful Response

```json
{
    "message": "PDF uploaded successfully",
    "document": {
        "originalName": "notes.pdf",
        "filename": "generated-filename.pdf",
        "fileSize": 102400
    }
}
```

The actual response also contains the remaining document fields and MongoDB-generated information.

---

## 13. Current Implementation vs Future RAG Integration

The current implementation establishes the document upload and storage pipeline.

However, uploading and storing a PDF is only the first stage of RAG.

The following components are planned for the next stage:

| Component                | Status      |
| ------------------------ | ----------- |
| PDF Upload Interface     | Completed   |
| Backend Upload API       | Completed   |
| JWT Authentication       | Completed   |
| PDF Validation           | Implemented |
| Local File Storage       | Completed   |
| MongoDB Metadata Storage | Completed   |
| PDF Text Extraction      | Planned     |
| Text Chunking            | Planned     |
| Embedding Generation     | Planned     |
| Vector Database          | Planned     |
| Similarity Search        | Planned     |
| Context Retrieval        | Planned     |
| RAG-based AI Responses   | Planned     |

### Planned RAG Workflow

```text
       Uploaded PDF
             |
             |
       Text Extraction
             |
             |
         Chunking
             |
             |
     Embedding Generation
             |
             |
       Vector Database
             |
             |
       User's Question
             |
             |
       Similarity Search
             |
             |
      Retrieve Relevant
           Chunks
             |
             |
      Send Context + Query
         to AI Model
             |
             |
       Generate Answer
```

The purpose of this pipeline is to allow SigmaGPT to generate answers using information from the user's uploaded documents rather than relying only on the AI model's existing knowledge.

---

## Conclusion

The PDF upload backend establishes the foundation for document-based conversations in SigmaGPT.

It combines JWT authentication, Multer-based file handling, local storage and MongoDB metadata management.

The implementation also maintains document ownership by associating each uploaded document with its authenticated user, which will be important when implementing user-specific document retrieval in the RAG pipeline.
