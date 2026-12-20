import "./App.css";
import Sidebar from "./Sidebar.jsx";
import Chatwindow from "./Chatwindow.jsx";
import { Mycontext } from "./Mycontext.jsx";
import { useState } from "react";
import { v1 as uuidv1 } from "uuid";
function App() {
  const [prompt, setprompt]=useState("");
  const [reply,setreply]=useState(null);
  const [currthreadId, setcurrthreadId]= useState(uuidv1());
  const [loading, setLoading] = useState(false);
  const [prevChats, setPrevChats] = useState([]); //stores all chats of curr threads
  const [newChat, setNewChat] = useState(true);
  const [allThreads, setAllThreads] = useState([]);
  const providervalues = {
    prompt, setprompt,
    reply, setreply,
    currthreadId, setcurrthreadId,
    loading, setLoading,
    prevChats, setPrevChats,
    newChat, setNewChat,
    allThreads, setAllThreads
  };
  return (
    <div className="app">
      <Mycontext.Provider value={providervalues}>
        <Sidebar></Sidebar>
        <Chatwindow></Chatwindow>
      </Mycontext.Provider>
    </div>
  );
}


export default App;
