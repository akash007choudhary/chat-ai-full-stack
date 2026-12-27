const { generateEmbeddings } = require("./services/embeddingService");

const testEmbedding = async () => {

    const texts = [
        "Artificial Intelligence is transforming technology.",
        "Machine learning is a branch of AI.",
        "Deep learning uses neural networks."
    ];

    const embeddings = await generateEmbeddings(texts);

    console.log("Total embeddings:", embeddings.length);

    embeddings.forEach((embedding, index) => {
        console.log(`Chunk ${index + 1}:`, embedding.length);
    });
};

testEmbedding();