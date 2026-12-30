
# Document Deletion in SigmaGPT

## 1. Overview

Implemented a document deletion feature that allows authenticated users to permanently delete their uploaded PDF documents.

When a user deletes a PDF, we remove three things:

1. Physical PDF file from the backend's local storage.
2. Extracted text chunks and their embeddings from MongoDB.
3. Document metadata from MongoDB.

This ensures that deleted documents are also removed from the RAG retrieval system.

---

## 2. Backend – DELETE API Route

**Endpoint:**

`DELETE /api/documents/:documentId`

The route is protected using authentication middleware (`auth`).

### Step 1: Validate Document ID

```js
if (!mongoose.Types.ObjectId.isValid(documentId)) {
  return res.status(400).json({
    message: "Invalid document ID",
  });
}
```

We validate the ID before querying MongoDB to avoid invalid database queries.

### Step 2: Find the Document

```js
const document = await Document.findOne({
  _id: documentId,
  userId: req.userId,
});
```

We check both the document ID and logged-in user's ID.

**Why?**

This ensures that a user can delete only their own documents and cannot delete another user's PDF.

### Step 3: Delete the Physical PDF

```js
await fs.unlink(document.filePath);
```

- `fs.unlink()` is a Node.js filesystem method.
- It deletes the actual uploaded PDF from the backend's storage folder.
- The file path is obtained from the document metadata stored in MongoDB.

We also handle the `ENOENT` error.

**ENOENT = Error NO ENTry**

It means the requested file does not exist. If the file is already missing, we can continue cleaning up the database records.

### Step 4: Delete Chunks and Embeddings

```js
const deletedChunks = await DocumentChunk.deleteMany({
  documentId: document._id,
  userId: req.userId,
});
```

During PDF upload, we extracted the PDF text, divided it into smaller chunks, generated embeddings and stored them in the `DocumentChunks` collection.

Each chunk contains:

- `documentId`
- `userId`
- `pageNumber`
- `chunkIndex`
- `chunkText`
- `embedding`

**Why do we delete chunks?**

Our RAG system retrieves relevant chunks using vector search.

If we delete only the original PDF but leave its chunks and embeddings in MongoDB, the AI could still retrieve information from that deleted document.

Therefore, `deleteMany()` removes all chunks associated with that document.

**Important:** Embeddings are stored inside the `DocumentChunks` collection itself. Therefore, deleting the chunk documents also deletes their embeddings. We do not need a separate embedding deletion operation.

### Step 5: Delete Document Metadata

```js
await Document.deleteOne({
  _id: document._id,
  userId: req.userId,
});
```

The `Documents` collection stores metadata such as:

- Original filename
- Stored filename
- File path
- File size
- User ID
- Upload date

Deleting the physical PDF does not automatically delete its MongoDB record.

Therefore, we separately delete the metadata so the document no longer appears in the user's My Documents list.

---

## 3. Frontend – Document Deletion

Implemented the delete functionality inside `Sidebar.jsx`, where uploaded documents are displayed.

### Step 1: Delete Document Function

The frontend sends a DELETE request to the backend:

```js
fetch(`http://localhost:3000/api/documents/${documentId}`, {
  method: "DELETE",
  credentials: "include",
});
```

`credentials: "include"` sends the authentication cookie with the request.

### Step 2: Update Frontend State

After successful deletion:

```js
setDocuments((prev) =>
  prev.filter((doc) => doc._id !== documentId)
);
```

This removes the deleted document from React state without refreshing the page.

We also clear the selected document if it was the one being deleted:

```js
if (selectedDocument?._id === documentId) {
  setSelectedDocument(null);
}
```

This prevents SigmaGPT from continuing to treat the deleted PDF as the active document.

---

## 4. Custom Delete Confirmation Popup

Instead of immediately deleting a document when the trash icon is clicked, we implemented a custom confirmation popup.

### State Management

```js
const [documentToDelete, setDocumentToDelete] = useState(null);
```

This state stores the document selected for deletion.

### Working

1. User clicks the trash icon.
2. The selected document is stored in `documentToDelete`.
3. The confirmation popup appears.
4. User can choose Cancel or Delete.
5. Cancel closes the popup without deleting anything.
6. Delete calls the `deleteDocument()` function and closes the popup.

We also used:

```js
e.stopPropagation();
```

This prevents clicking the trash icon from triggering the parent document's click event, which would otherwise select the PDF.

---

## 5. Complete Deletion Workflow

```text
User clicks Delete
       |
       v
Confirmation Popup
       |
       v
User confirms deletion
       |
       v
Frontend sends DELETE request
       |
       v
Authentication Middleware
       |
       v
Validate Document ID
       |
       v
Find document belonging to user
       |
       v
Delete physical PDF using fs.unlink()
       |
       v
Delete associated chunks and embeddings
       |
       v
Delete document metadata
       |
       v
Send success response
       |
       v
Update React state
       |
       v
Clear selected document if necessary
       |
       v
Document disappears from Sidebar
```

---

## 6. Important Concepts Learned

| Concept                               | Purpose                                                                  |
| ------------------------------------- | ------------------------------------------------------------------------ |
| `router.delete()`                   | Creates an API endpoint for deleting resources.                          |
| `mongoose.Types.ObjectId.isValid()` | Validates MongoDB document IDs.                                          |
| `fs.unlink()`                       | Deletes a physical file from the server.                                 |
| `deleteMany()`                      | Deletes multiple matching MongoDB documents.                             |
| `deleteOne()`                       | Deletes one matching MongoDB document.                                   |
| `ENOENT`                            | Error indicating that a file or directory does not exist.                |
| `userId` validation                 | Prevents users from deleting other users' documents.                     |
| `setDocuments()`                    | Updates the frontend document list.                                      |
| `setSelectedDocument(null)`         | Clears the active document selection.                                    |
| `e.stopPropagation()`               | Prevents a child click event from triggering its parent's click handler. |

## 7. Important Backend Design Note

Deleting a physical file and deleting MongoDB records are two separate operations.

They are not automatically part of one atomic transaction.

In our current implementation, we delete the physical PDF first, then its chunks and metadata. If the file is already missing, we handle `ENOENT` and continue database cleanup.

For a larger production application, this process could be improved using a more robust cleanup or retry mechanism.

---

## Final Result

SigmaGPT now supports complete PDF document deletion.

- Physical PDF is deleted from backend storage.
- Extracted chunks are deleted.
- Stored embeddings are deleted along with their chunks.
- MongoDB document metadata is deleted.
- Frontend document list updates immediately.
- Active document selection is cleared when necessary.
- Custom confirmation popup prevents accidental deletion.

**RAG integration benefit:** Deleted documents no longer remain available to the vector search system because their associated chunks and embeddings are removed.
