import { useState, useRef } from "react";
import "./DocumentUpload.css";
function DocumentUpload() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef(null);

  // Validate selected PDF
  const handleFile = (selectedFile) => {
    setMessage("");

    if (!selectedFile) return;

    if (selectedFile.type !== "application/pdf") {
      setMessage("Only PDF files are allowed!");
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setMessage("File size must be below 10 MB!");
      return;
    }

    setFile(selectedFile);
  };

  // Handle file selection only the first one if multiple selected
  const handleFileChange = (e) => {
    handleFile(e.target.files[0]);
  };

  // Handle drag over
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  // Handle drag leave
  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  // Handle file drop
  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);

    const droppedFile = e.dataTransfer.files[0];

    handleFile(droppedFile);
  };

  // Upload PDF to backend
  const handleUpload = async () => {
    if (!file) {
      setMessage("Please select a PDF first!");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const formData = new FormData();

      formData.append("document", file);

      const response = await fetch(
        "http://localhost:3000/api/documents/upload",
        {
          method: "POST",
          credentials: "include",
          body: formData,
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Upload failed");
      }

      setMessage("PDF uploaded successfully!");
      setFile(null);

      fileInputRef.current.value = "";
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="documentUpload">
      <div
        className={`dropZone ${isDragging ? "dragging" : ""}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current.click()}
      >
        <h3>Upload your PDF</h3>

        <p>Drag and drop your PDF here</p>

        <p>or click to browse files</p>

        <input
          type="file"
          accept=".pdf,application/pdf"
          ref={fileInputRef}
          onChange={handleFileChange}
          hidden
        />
      </div>

      {file && <p>Selected file: {file.name}</p>}

      <button onClick={handleUpload} disabled={!file || loading}>
        {loading ? "Uploading..." : "Upload PDF"}
      </button>

      {message && <p>{message}</p>}
    </div>
  );
}

export default DocumentUpload;
