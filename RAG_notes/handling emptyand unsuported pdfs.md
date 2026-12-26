
# PDF Error Handling and File Cleanup

## 1. Why is Error Handling Required?

Users may upload:

- Empty PDFs.
- Corrupted PDFs.
- Unsupported files.
- Files exceeding the size limit.

We should reject invalid files and prevent unnecessary storage consumption.

## 2. Handling Empty PDFs

After extracting text from a PDF, we check whether the extracted text is empty.

```js
if (!extractedData.text.trim()) {
    return res.status(400).json({
        message: "This PDF contains no extractable text."
    });
}
```

### How does it work?

Suppose the extracted text is:

```js
extractedData.text = "    \n    ";
```

**Step 1: `extractedData.text`**

Accesses the complete extracted text.

**Step 2: `.trim()`**

Removes whitespace and newline characters from the beginning and end.

```js
"    \n    ".trim()
```

Output:

```js
""
```

**Step 3: `!` (NOT operator)**

An empty string is considered falsy in JavaScript.

```js
!""  // true
```

Therefore, the condition becomes true, and the PDF is rejected with HTTP status 400.

**Important:** We check whether the PDF contains extractable text, not whether the PDF file itself is empty.

## 3. Handling Corrupted PDFs

We use a separate `try-catch` around PDF extraction.

```js
let extractedData;

try {
    extractedData = await extractPDF(req.file.path);
} catch (err) {
    return res.status(400).json({
        message: "Invalid or corrupted PDF."
    });
}
```

**Why separate try-catch?**

- Inner catch → Handles PDF extraction errors.
- Outer catch → Handles server errors, such as MongoDB failures.

## 4. Deleting Rejected Files

Import Node.js file system module:

```js
const fs = require("fs/promises");
```

Use a flag:

```js
let keepUploadedFile = false;
```

After successful MongoDB storage:

```js
await newDocument.save();
keepUploadedFile = true;
```

Use `finally` for cleanup:

```js
finally {
    if (req.file && !keepUploadedFile) {
        try {
            await fs.unlink(req.file.path);
        } catch (err) {
            console.error(err.message);
        }
    }
}
```

### What is `finally`?

`finally` executes after the `try-catch` process, including when the code returns early.

We use it for cleanup operations.

## 5. Final Behaviour

| Situation                        | HTTP Status | File Action |
| -------------------------------- | ----------- | ----------- |
| Valid PDF                        | 201         | Keep        |
| Empty PDF                        | 400         | Delete      |
| Corrupted PDF (extraction fails) | 400         | Delete      |
| MongoDB error                    | 500         | Delete      |

## 6. Important Concepts to Remember

- `trim()` → Removes leading and trailing whitespace.
- `!` → NOT operator; reverses a boolean result.
- `try-catch` → Handles errors.
- Inner catch → Handles PDF extraction failures.
- Outer catch → Handles server/database failures.
- `finally` → Performs cleanup.
- `fs.unlink()` → Deletes a file.
- `keepUploadedFile` → Decides whether the uploaded file should remain.
