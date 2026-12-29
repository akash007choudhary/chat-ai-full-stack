const mongoose = require("mongoose");
const DocumentChunk = require("../models/documentChunks");
const { generateEmbedding } = require("./embeddingService");

const similaritySearch = async (question, userId, documentId) => {
  // Step 1: Generate embedding for the user's question
  const queryEmbedding = await generateEmbedding(question);

  // Step 2: Convert IDs into MongoDB ObjectIds
  const userObjectId = new mongoose.Types.ObjectId(userId);
  const documentObjectId = new mongoose.Types.ObjectId(documentId);

  // Step 3: Search for similar chunks
  const results = await DocumentChunk.aggregate([
    {
      $vectorSearch: {
        index: "vector_index",
        path: "embedding",
        queryVector: queryEmbedding,
        numCandidates: 100,
        limit: 3,

        filter: {
          $and: [
            { userId: { $eq: userObjectId } },
            { documentId: { $eq: documentObjectId } },
          ],
        },
      },
    },

    // Step 4: Select required fields
    {
      $project: {
        _id: 0,
        chunkText: 1,
        pageNumber: 1,
        chunkIndex: 1,
        score: { $meta: "vectorSearchScore" },
      },
    },
  ]);

  return results;
};

module.exports = similaritySearch;
