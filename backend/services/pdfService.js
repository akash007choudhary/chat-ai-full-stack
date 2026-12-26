// Its responsibility is to read PDF files and extract their contents.
const { PDFParse } = require("pdf-parse");
// It is a built-in Node.js module.
// It allows our backend to interact with files stored on our computer.
const fs = require("fs");

const extractPDF = async (filePath) => {
    let parser;

    try {
        // Read the uploaded PDF
        const data = fs.readFileSync(filePath);

        // Create PDF parser
        parser = new PDFParse({ data });

        // Extract text
        const result = await parser.getText();

        // Return extracted information
        return {
            totalPages: result.total,
            text: result.text,
            pages: result.pages.map((page) => ({
                pageNumber: page.num,
                text: page.text
            }))
        };

    } catch (err) {
        throw new Error("PDF extraction failed: " + err.message);

    } finally {
        // Release parser resources
        if (parser) {
            await parser.destroy();
        }
    }
};

module.exports = extractPDF;