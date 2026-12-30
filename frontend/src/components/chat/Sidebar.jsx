import "./Sidebar.css";
import { useContext, useEffect, useState } from "react";
import { Mycontext } from "../../context/Mycontext.jsx";
import { v1 as uuidv1 } from "uuid";

function Sidebar() {
  const [showDocuments, setShowDocuments] = useState(false);
  const [documentToDelete, setDocumentToDelete] = useState(null);
  const {
    documents,
    setDocuments,
    prompt,
    setprompt,
    reply,
    setreply,
    currthreadId,
    setcurrthreadId,
    loading,
    setLoading,
    prevChats,
    setPrevChats,
    allThreads,
    setNewChat,
    setAllThreads,
    selectedDocument,
    setSelectedDocument,
  } = useContext(Mycontext);

  const getAllDocuments = async () => {
    try {
      const response = await fetch("http://localhost:3000/api/documents", {
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Failed to fetch documents");
      }

      const res = await response.json();

      setDocuments(res.documents);
    } catch (err) {
      console.log(err);
    }
  };
  useEffect(() => {
    getAllDocuments();
  }, []);

  const deleteDocument = async (documentId) => {
    try {
      const response = await fetch(
        `http://localhost:3000/api/documents/${documentId}`,
        {
          method: "DELETE",
          credentials: "include",
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete document");
      }

      // Remove deleted document from frontend state
      setDocuments((prev) => prev.filter((doc) => doc._id !== documentId));

      // Clear selected document if it was deleted
      if (selectedDocument?._id === documentId) {
        setSelectedDocument(null);
      }

      console.log(result.message);
    } catch (err) {
      console.error("DOCUMENT DELETION ERROR:", err);
    }
  };

  const getAllThreads = async () => {
    try {
      const response = await fetch("http://localhost:3000/api/thread", {
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Failed to fetch threads. Please login.");
      }
      const res = await response.json();
      if (!Array.isArray(res)) {
        throw new Error("Invalid threads response");
      }
      // console.log("Fetched Threads:", res);
      const filteredData = res.map((thread) => ({
        threadId: thread.threadId,
        title: thread.title,
        updatedAt: thread.updatedAt,
      }));
      filteredData.sort((a, b) => {
        return (
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        );
      });

      // console.log("Filtered Threads:", filteredData);
      setAllThreads(filteredData);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    getAllThreads();
  }, [currthreadId, reply]);

  useEffect(() => {
    console.log("Current Selected Document:", selectedDocument);
  }, [selectedDocument]);
  const createNewChat = () => {
    setNewChat(true);
    setprompt("");
    setreply(null);
    setcurrthreadId(uuidv1());
    setPrevChats([]);
  };

  const changeThread = async (newThreadId) => {
    setcurrthreadId(newThreadId);

    try {
      const response = await fetch(
        `http://localhost:3000/api/thread/${newThreadId}`,
        {
          credentials: "include",
        },
      );
      if (!response.ok) {
        throw new Error("Failed to fetch conversation");
      }
      const res = await response.json();

      console.log(res);
      setPrevChats(res);
      setNewChat(false);
      setreply(null);
    } catch (err) {
      console.log(err);
    }
  };

  const deleteThread = async (threadId) => {
    try {
      const response = await fetch(
        `http://localhost:3000/api/thread/${threadId}`,
        { method: "DELETE", credentials: "include" },
      );
      if (!response.ok) {
        throw new Error("Failed to delete conversation");
      }

      const res = await response.json();
      console.log(res);

      setAllThreads((prev) =>
        prev.filter((thread) => thread.threadId !== threadId),
      );

      if (threadId === currthreadId) {
        createNewChat();
      }
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <section className="sidebar">
      <button>
        <img src="src/assets/blacklogo.png" alt="gpt logo" className="logo" />

        <span onClick={createNewChat}>
          New Chat &nbsp;
          <i className="fa-solid fa-pen-to-square"></i>
        </span>
      </button>
      <div className="myDocuments">
        <div
          className="documentsHeading"
          onClick={() => setShowDocuments(!showDocuments)}
        >
          <span>
            <i className="fa-solid fa-folder"></i>
            &nbsp; My Documents
          </span>

          <i
            className={`fa-solid ${showDocuments ? "fa-chevron-down" : "fa-chevron-right"}`}
          ></i>
        </div>

        {showDocuments && (
          <ul className="documentList">
            {documents.length > 0 ? (
              documents.map((doc) => (
                <li
                  key={doc._id}
                  onClick={() => {
                    console.log("PDF CLICKED:", doc.originalName);
                    setSelectedDocument(doc);
                  }}
                  className={
                    selectedDocument?._id === doc._id ? "selectedDocument" : ""
                  }
                >
                  <span className="documentName">
                    <i className="fa-solid fa-file-pdf"></i>
                    &nbsp; {doc.originalName}
                  </span>

                  <i
                    className="fa-solid fa-trash deleteDocument"
                    onClick={(e) => {
                      e.stopPropagation();
                      setDocumentToDelete(doc);
                    }}
                  ></i>
                </li>
              ))
            ) : (
              <p>No documents uploaded yet.</p>
            )}
          </ul>
        )}
      </div>
      <div className="historyContainer">
        <h4 className="historyHeading">History</h4>

        <ul className="history">
          {allThreads.map((thread) => (
            <li
              key={thread.threadId}
              onClick={() => changeThread(thread.threadId)}
              className={thread.threadId === currthreadId ? "highlighted" : ""}
            >
              <span className="threadTitle">
                {thread.title.split(" ").length > 3
                  ? thread.title.split(" ").slice(0, 3).join(" ") + "..."
                  : thread.title}
              </span>
              <i
                className="fa-solid fa-trash"
                onClick={(e) => {
                  e.stopPropagation();
                  deleteThread(thread.threadId);
                }}
              ></i>
            </li>
          ))}
        </ul>
      </div>

      <div className="sign">
        <p>By AkasH &hearts;</p>
      </div>
      {documentToDelete && (
  <div
    className="deleteModalOverlay"
    onClick={() => setDocumentToDelete(null)}
  >
    <div
      className="deleteModal"
      onClick={(e) => e.stopPropagation()}
    >
      <i className="fa-solid fa-trash deleteModalIcon"></i>

      <h3>Delete Document?</h3>

      <p>
        Are you sure you want to delete
        <strong> {documentToDelete.originalName}</strong>?
        This action cannot be undone.
      </p>

      <div className="deleteModalButtons">
        <button
          className="cancelDeleteBtn"
          onClick={() => setDocumentToDelete(null)}
        >
          Cancel
        </button>

        <button
          className="confirmDeleteBtn"
          onClick={() => {
            deleteDocument(documentToDelete._id);
            setDocumentToDelete(null);
          }}
        >
          Delete
        </button>
      </div>
    </div>
  </div>
)}
    </section>
  );
}

export default Sidebar;
