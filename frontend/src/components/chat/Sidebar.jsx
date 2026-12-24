import "./Sidebar.css";
import { useContext, useEffect } from "react";
import { Mycontext } from "../../context/Mycontext.jsx";
import { v1 as uuidv1 } from "uuid";

function Sidebar() {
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
    allThreads,
    setNewChat,
    setAllThreads,
  } = useContext(Mycontext);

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
                e.stopPropagation(); //stop event bubbling
                deleteThread(thread.threadId);
              }}
            ></i>
          </li>
        ))}
      </ul>

      <div className="sign">
        <p>By AkasH &hearts;</p>
      </div>
    </section>
  );
}

export default Sidebar;
