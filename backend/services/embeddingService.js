const { pipeline } = require("@huggingface/transformers");

let extractor = null;

// Load the model only once
const loadModel = async () => {
    if (!extractor) {
        console.log("Loading embedding model...");

        extractor = await pipeline(
            "feature-extraction",
            "sentence-transformers/all-MiniLM-L6-v2"
        );

        console.log("Embedding model loaded successfully!");
    }

    return extractor;
};

// Generate embedding for a single text
const generateEmbedding = async (text) => {

    const model = await loadModel();

    const output = await model(text, {
        pooling: "mean",
        normalize: true
    });

    const embedding = output.tolist()[0];

    return embedding;
};

// Generate embeddings for multiple texts
const generateEmbeddings = async (texts) => {

    const model = await loadModel();

    const output = await model(texts, {
        pooling: "mean",
        normalize: true
    });

    const embeddings = output.tolist();

    return embeddings;
};

module.exports = {
    loadModel,
    generateEmbedding,
    generateEmbeddings
};