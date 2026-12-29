const express = require("express");
const router = express.Router();
const extractPDF = require("../services/pdfService");
const upload = require("../middleware/multer");
const auth = require("../middleware/auth");
const Document = require("../models/documents");
const fs = require("fs/promises");
const chunkText = require("../services/chunkText");
const similaritySearch = require("../services/similaritySearch");
const mongoose = require("mongoose");

const { generateEmbeddings } = require("../services/embeddingService");
const DocumentChunk = require("../models/documentChunks");

// PDF Upload API
router.post("/upload", auth, upload.single("document"), async (req, res) => {
  let keepUploadedFile = false;
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Please upload a PDF",
      });
    }
    // Extract text from uploaded PDF
    let extractedData;

    try {
      extractedData = await extractPDF(req.file.path);
    } catch (err) {
      console.error("PDF EXTRACTION ERROR:", err);

      return res.status(400).json({
        message: "Invalid or corrupted PDF. Please upload a valid PDF.",
      });
    }
    // check empty pdf if empty then messge
    if (!extractedData.text.trim()) {
      return res.status(400).json({
        message: "This PDF contains no extractable text.",
      });
    }

    const chunks = chunkText(extractedData.pages);
    console.log("Total Chunks Generated:", chunks.length);

    console.log("Total Pages:", extractedData.totalPages);
    console.log("Extracted Pages:", extractedData.pages.length);
    // save pdf metadata
    const newDocument = new Document({
      userId: req.userId,

      originalName: req.file.originalname,

      filename: req.file.filename,

      filePath: req.file.path,

      fileSize: req.file.size,
    });

    await newDocument.save();

    // Generate embeddings for all chunks
    const texts = chunks.map((chunk) => chunk.chunkText);

    const embeddings = await generateEmbeddings(texts);

    // Prepare documents for MongoDB
    const chunkDocuments = chunks.map((chunk, index) => ({
      documentId: newDocument._id,
      userId: req.userId,
      pageNumber: chunk.pageNumber,
      chunkIndex: index,
      chunkText: chunk.chunkText,
      embedding: embeddings[index],
    }));

    // Save all chunks in MongoDB
    await DocumentChunk.insertMany(chunkDocuments);

    console.log("Chunks and embeddings saved successfully!");
    keepUploadedFile = true;
    res.status(201).json({
      message: "PDF uploaded successfully",
      document: newDocument,
    });
  } catch (err) {
    console.error("UPLOAD ERROR:", err);

    res.status(500).json({
      message: "Error uploading PDF",
      error: err.message,
    });
  } finally {
    if (req.file && !keepUploadedFile) {
      try {
        await fs.unlink(req.file.path);
        console.log("Rejected PDF deleted successfully");
      } catch (err) {
        console.error("File deletion error:", err.message);
      }
    }
  }
});

// GET all documents uploaded by the logged-in user
router.get("/", auth, async (req, res) => {
  try {
    const documents = await Document.find({
      userId: req.userId,
    }).sort({ uploadedAt: -1 });

    res.status(200).json({
      message: "Documents fetched successfully",
      documents: documents,
    });
  } catch (err) {
    res.status(500).json({
      message: "Error fetching documents",
      error: err.message,
    });
  }
});

// Similarity Search API
router.post("/:documentId/search", auth, async (req, res) => {
  try {
    const { documentId } = req.params;
    const { question } = req.body;

    // Step 1: Validate question
    if (!question || !question.trim()) {
      return res.status(400).json({
        message: "Please provide a question",
      });
    }

    // Step 2: Validate documentId
    if (!mongoose.Types.ObjectId.isValid(documentId)) {
      return res.status(400).json({
        message: "Invalid document ID",
      });
    }

    // Step 3: Check whether this document belongs to the logged-in user
    const document = await Document.findOne({
      _id: documentId,
      userId: req.userId,
    });

    if (!document) {
      return res.status(404).json({
        message: "Document not found",
      });
    }

    // Step 4: Perform similarity search
    const results = await similaritySearch(question, req.userId, documentId);

    // Step 5: Return relevant chunks
    res.status(200).json({
      message: "Similarity search successful",
      results: results,
    });
  } catch (err) {
    console.error("SIMILARITY SEARCH ERROR:", err);

    res.status(500).json({
      message: "Error performing similarity search",
      error: err.message,
    });
  }
});

module.exports = router;
