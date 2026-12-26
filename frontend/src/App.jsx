import "./App.css";
import Sidebar from "./components/chat/Sidebar.jsx";
import Chatwindow from "./components/chat/Chatwindow.jsx";
import { Mycontext } from "./context/Mycontext.jsx";
import { useState, useContext } from "react";
import { AuthContext } from "./context/AuthContext.jsx";
import { v1 as uuidv1 } from "uuid";
import Login from "./components/auth/Login.jsx";
import Signup from "./components/auth/Signup.jsx";
import { Routes, Route, Navigate } from "react-router-dom";

import DocumentUpload from "./components/documents/DocumentUpload";

function App() {
  const { user, authLoading } = useContext(AuthContext);
  const [prompt, setprompt] = useState("");
  const [reply, setreply] = useState(null);
  const [currthreadId, setcurrthreadId] = useState(uuidv1());
  const [loading, setLoading] = useState(false);
  const [prevChats, setPrevChats] = useState([]); //stores all chats of curr threads
  const [newChat, setNewChat] = useState(true);
  const [allThreads, setAllThreads] = useState([]);
  const [selectedDocument, setSelectedDocument] = useState(null);
const [documents, setDocuments] = useState([]);
  const providervalues = {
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
    newChat,
    setNewChat,
    allThreads,
    setAllThreads,
    selectedDocument,
    setSelectedDocument,
     documents,
    setDocuments,
  };
  if (authLoading) {
    return <h2>Checking authentication...</h2>;
  }

  return (
    <Routes>
      {/* Login Page */}
      <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />

      {/* Signup Page */}
      <Route path="/signup" element={user ? <Navigate to="/" /> : <Signup />} />

      <Route path="/upload" element={<DocumentUpload />} />

      {/* Chat Application */}
      <Route
        path="/"
        element={
          user ? (
            <div className="app">
              <Mycontext.Provider value={providervalues}>
                <Sidebar />
                <Chatwindow />
              </Mycontext.Provider>
            </div>
          ) : (
            <Navigate to="/login" />
          )
        }
      />
    </Routes>
  );
}

export default App;
