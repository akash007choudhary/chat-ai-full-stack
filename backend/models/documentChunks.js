const mongoose = require("mongoose");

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