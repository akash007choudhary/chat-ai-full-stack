import "./Chatwindow.css";
import Chat from "./Chat";
import { Mycontext } from "../../context/Mycontext";
import { AuthContext } from "../../context/AuthContext";
import { useContext, useState, useEffect } from "react";
import { HashLoader } from "react-spinners";
import { useNavigate } from "react-router-dom";
import DocumentUpload from "../documents/DocumentUpload";

function Chatwindow() {
  const { setUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [showUpload, setShowUpload] = useState(false);
  const {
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
    selectedDocument,
    setSelectedDocument,
  } = useContext(Mycontext);
  const [isOpen, setIsOpen] = useState(false);

  const getreply = async () => {
    const userMessage = prompt;

    if (!userMessage.trim()) return;

    setPrevChats((prevChats) => [
      ...prevChats,
      {
        role: "user",
        content: userMessage,
      },
    ]);

    setprompt("");

    // "Include cookies when communicating with this backend, subject to cookie and browser security rules."
    const options = {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: userMessage,
        threadId: currthreadId,
        documentId: selectedDocument?._id || null,
      }),
    };

    setLoading(true);

    try {
      const response = await fetch("http://localhost:3000/api/chat", options);
      const data = await response.json();

      setreply(data.reply);

      setPrevChats((prevChats) => [
        ...prevChats,
        {
          role: "assistant",
          content: data.reply,
        },
      ]);

      console.log(data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  // append new chat to previous chat
  useEffect(() => {
    if (prompt && reply) {
      setPrevChats((prevChats) => [
        ...prevChats,
        {
          role: "user",
          content: prompt,
        },
        {
          role: "assistant",
          content: reply,
        },
      ]);
    }

    setprompt("");
  }, [reply]);
  const handleProfileClick = () => {
    setIsOpen(!isOpen);
  };

  const handleLogout = async () => {
    try {
      await fetch("http://localhost:3000/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });

      setUser(null);
      navigate("/login");
    } catch (err) {
      console.log("Logout failed:", err);
    }
  };

  return (
    <div className="chatWindow">
      <div className="navbar">
        <span>
          SigmaGPT <i className="fa-solid fa-chevron-down"></i>
        </span>
        <div className="userIconDiv" onClick={handleProfileClick}>
          <span className="userIcon">
            {user?.profilePicture ? (
              <img src={user.profilePicture} alt="Profile" />
            ) : (
              <i className="fa-solid fa-user"></i>
            )}
          </span>
        </div>
      </div>
      {isOpen && (
        <div className="dropDown" onMouseLeave={() => setIsOpen(false)}>
          <div className="dropDownItem">
            <i class="fa-solid fa-gear"></i> Settings
          </div>
          <div className="dropDownItem">
            <i class="fa-solid fa-cloud-arrow-up"></i> Upgrade plan
          </div>
          <div className="dropDownItem" onClick={handleLogout}>
            <i class="fa-solid fa-arrow-right-from-bracket"></i> Log out
          </div>
        </div>
      )}

      {loading && <HashLoader color="#36d7b7" />}
      <Chat />
      {showUpload && (
        <div className="uploadOverlay" onClick={() => setShowUpload(false)}>
          <div className="uploadPopup" onClick={(e) => e.stopPropagation()}>
            <DocumentUpload onClose={() => setShowUpload(false)} />
          </div>
        </div>
      )}
      <div className="chatInput">
        {selectedDocument && (
          <div className="selectedPdf">
            <span>
              <i className="fa-solid fa-file-pdf"></i>
              &nbsp; {selectedDocument.originalName}
            </span>

            <i
              className="fa-solid fa-xmark"
              onClick={() => setSelectedDocument(null)}
            ></i>
          </div>
        )}
        <div className="inputBox">
          <div
            className="uploadIcon"
            onClick={() => setShowUpload(true)}
            title="Upload PDF"
          >
            <i className="fa-solid fa-plus"></i>
          </div>
          <input
            type="text"
            placeholder="Ask anything..."
            value={prompt}
            onChange={(e) => {
              setprompt(e.target.value);
            }}
            onKeyDown={(e) => (e.key === "Enter" ? getreply() : "")}
          />
          <div id="submit" onClick={getreply}>
            <i className="fa-solid fa-paper-plane"></i>
          </div>
        </div>

        <p className="info">
          SigmaGPT can make mistakes. Check important info.
        </p>
      </div>
    </div>
  );
}

export default Chatwindow;
