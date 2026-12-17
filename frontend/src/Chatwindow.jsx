import "./Chatwindow.css";
import Chat from "./Chat";
import { Mycontext } from "./Mycontext";
import { useContext , useState,useEffect } from "react";
import { HashLoader } from "react-spinners";



function Chatwindow() {
 
  const { prompt, setprompt, reply, setreply, currthreadId, setcurrthreadId,loading ,setLoading,prevChats, setPrevChats} =
    useContext(Mycontext);

  const getreply = async () => {
    const options = {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: prompt,
        threadId: currthreadId,
      }),
    };
    setLoading(true);
    try {
      const response = await fetch("http://localhost:3000/api/chat", options);
      const data = await response.json();

      setreply(data.reply);

      console.log(data);
    } catch (err) {
      console.log(err);
    } finally{
      setLoading(false);
    }
    
  };


// append new chat to previous chat 
 useEffect(() => {
        if(prompt && reply) {
            setPrevChats(prevChats => (
                [...prevChats, {
                    role: "user",
                    content: prompt
                },{
                    role: "assistant",
                    content: reply
                }]
            ));
        }

        setprompt("");
    }, [reply]);


  return (
    <div className="chatWindow">
      <div className="navbar">
        <span>
          SigmaGPT <i className="fa-solid fa-chevron-down"></i>
        </span>
        <div className="userIconDiv">
          <span className="userIcon">
            <i className="fa-solid fa-user"></i>
          </span>
        </div>
      </div>

      {loading && <HashLoader color="#36d7b7" />}
      <Chat />

      <div className="chatInput">
        <div className="inputBox">
          <input
            type="text"
            placeholder="Ask anything..."
            value={prompt}
            onChange={(e) => {
              setprompt(e.target.value);
            }}
            onKeyDown={(e) => e.key==='Enter'? getreply():""}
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



