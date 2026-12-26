const express = require("express");
const router = express.Router();

const upload = require("../middleware/multer");
const auth = require("../middleware/auth");
const Document = require("../models/documents");

// PDF Upload API
router.post("/upload", auth, upload.single("document"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Please upload a PDF",
      });
    }
    const newDocument = new Document({
      userId: req.userId,

      originalName: req.file.originalname,

      filename: req.file.filename,

      filePath: req.file.path,

      fileSize: req.file.size,
    });

    await newDocument.save();

    res.status(201).json({
      message: "PDF uploaded successfully",
      document: newDocument,
    });
  } catch (err) {
    res.status(500).json({
      message: "Error uploading PDF",
      error: err.message,
    });
  }
});

// GET all documents uploaded by the logged-in user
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

module.exports = router;
