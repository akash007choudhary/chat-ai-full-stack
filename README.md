# Github

A MERN based Github replica with custom version control implemented from scratch.

1. app.use(express.json())
   It allows Express to read JSON data sent by the frontend.

   2 .CORS stands for  **Cross-Origin Resource Sharing** .

It allows your frontend to communicate with your backend even when they run on different origins.

1. **`async`** is used before a function to make it return a Promise and allow the use of `await` inside it.
2. **`await`** pauses the execution of that async function until a Promise is resolved or rejected.
3. It is commonly used for asynchronous tasks like API calls, so we can get the result before executing the next line.

1.we dont need to do crud opertions on the asnwr thus dont need to give them a id

# **backend databases :**

`// Thread Schema – Stores an entire conversation, including all its messages`

`// Message Schema – Stores individual messages (user and AI).`

### Schema, Model and Collection in Mongoose

1. **Schema (`threadSchema`):** Defines the structure of our documents, i.e., what fields and data types each document should contain.
2. **Model (`Thread`):** Used to perform database operations like creating, finding, updating and deleting documents in MongoDB.
3. **Collection (`threads`):** The actual place in MongoDB where all thread documents are stored.
4. **Document (`thread`):** A single record stored inside the collection.

**Example:**

- `threadSchema` = Blueprint of a chat.
- `Thread` = Used to manage chat records.
- `threads` = Collection storing all chats.
- `thread` = One individual chat.

**Important:** Mongoose model names are generally written in PascalCase (`Thread`), while collection names are automatically converted to lowercase plural (`threads`).

We can use `Thread` or `thread` as the JavaScript variable name for the model, but `Thread` is the common naming convention.

## POST `/chat` – Main Chat Route

This is the most important route in our backend. It connects the frontend, AI API and MongoDB.

Its job is to receive the user's message, get an AI response, store the conversation and send the response back to the frontend.

### 1. Receive the request

```js
const { threadId, message } = req.body;
```

- `threadId`: Identifies the conversation.
- `message`: Contains the user's question.

The frontend sends these values through a POST request.

### 2. Validate the request

```js
if (!threadId || !message) {
    return res.status(400).json({ error: "missing required fields" });
}
```

Checks whether both required fields are present. If something is missing, it returns a 400 error.

### 3. Find the existing thread

```js
let thread = await Thread.findOne({ threadId });
```

Searches MongoDB for a conversation with the given `threadId`.

There are two possibilities:

- **Thread doesn't exist:** MongoDB returns `null`.
- **Thread exists:** MongoDB returns the existing conversation document.

### 4. Create or update the thread

```js
if (!thread) {
    thread = new Thread({
        threadId,
        title: message,
        messages: [{ role: "user", content: message }]
    });
} else {
    thread.messages.push({ role: "user", content: message });
}
```

- If it's a new conversation, we create a new document using `new Thread()`.
- If the conversation already exists, we add the new message using `push()`.

`messages` is an array that stores both user and AI messages.

### 5. Get the AI response

```js
const assistantReply = await askAI(message);
```

Calls our `askAI()` function, which sends the user's message to the AI API (OpenRouter).

We use `await` because the API takes time to generate a response.

The generated answer is stored in `assistantReply`.

### 6. Add the AI response

```js
thread.messages.push({
    role: "assistant",
    content: assistantReply
});
```

Adds the AI's response to the same conversation.

- `user` represents the user's message.
- `assistant` represents the AI's response.

### 7. Update and save the thread

```js
thread.updatedAt = new Date();
await thread.save();
```

Updates the conversation's last modified time and saves all changes to MongoDB.

- New thread → A new document is created.
- Existing thread → The existing document is updated.

### 8. Send the response to the frontend

```js
res.json({ reply: assistantReply });
```

Sends the AI-generated answer back to React in JSON format.

### 9. Handle errors

```js
catch (err) {
    console.log(err);
    res.status(500).json({ error: "something went wrong" });
}
```

If something goes wrong during the process, the catch block handles the error and sends a 500 response.

---

### Complete Flow

**Frontend → Express Route → Validate Data → Find/Create Thread → Add User Message → Call AI API → Add AI Response → Save to MongoDB → Send Response to Frontend.**

### Important Note

Currently, we send only the latest message to `askAI(message)`. This means the AI doesn't automatically know the previous messages in that conversation.

To make the AI remember the conversation, we need to send the previous chat history along with the latest message.

### getreply() Function

The `getreply()` function handles communication between the frontend and backend to get the AI's response.

**Working:**

1. **Create request options:** Creates an `options` object that defines how the request will be sent to the backend.

   - `method: "POST"` – Tells the backend that we want to send data.
   - `headers` – Tells the backend that the data is in JSON format.
   - `body` – Contains the user's message and current thread ID.
   - `JSON.stringify()` – Converts the JavaScript object into JSON text so it can be sent.
2. **Send the request:** Uses `fetch()` to send the user's message and thread ID to the backend API.
3. **Receive the response:** Uses `response.json()` to convert the backend's JSON response into a JavaScript object.
4. **Update the reply:** Uses `setreply(data.reply)` to store the AI-generated response in React state and update the UI.
5. **Handle errors:** Uses `try-catch` to catch errors that may occur during the API request.

**When is it called?**

- When the user clicks the send button.
- When the user presses the Enter key.

### useEffect() Hook

`useEffect()` is a React hook used to perform side effects in a component. It runs code when a component renders or when specified state variables change.

**Example:**

```jsx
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
```

**Explanation:**

1. `[reply]` – The useEffect runs whenever the `reply` state changes.
2. `if(prompt && reply)` – Checks whether both the user's prompt and AI's reply exist.
3. `setPrevChats()` – Adds the user's message and AI's response to the previous chat history.
4. `...prevChats` – Copies all existing chat messages without deleting them.
5. `setprompt("")` – Clears the input field after processing the response.

**Why use useEffect here?**

Whenever the AI generates a new reply, we automatically add both the user's question and the AI's response to the chat history and clear the prompt.

**Dependency Array:**

- `[]` – Runs only after the initial render.
- `[reply]` – Runs after the initial render and whenever `reply` changes.
- No dependency array – Runs after every render.

# Sidebar Component – Chat History Management

## 1. Overview

The Sidebar component is responsible for managing and displaying previous conversations in SigmaGPT.

It allows users to:

- View all previously saved conversations.
- Start a new conversation.
- Open an existing conversation.
- Delete a conversation.
- Navigate between multiple conversations.

The application uses React Context API for state management, Express.js for backend APIs, and MongoDB for persistent storage.

### Technologies involved

- React.js – Frontend UI and state management.
- Context API – Sharing state between components.
- Fetch API – Communicating with the backend.
- Express.js – Backend API routes.
- MongoDB – Storing conversations.
- UUID – Generating unique conversation IDs.

---

# 2. Understanding the States

The Sidebar receives its states from `Mycontext.jsx`.

These states are actually created in `App.jsx`.

```jsx
const [prompt, setprompt] = useState("");
const [reply, setreply] = useState(null);
const [currthreadId, setcurrthreadId] = useState(uuidv1());
const [loading, setLoading] = useState(false);
const [prevChats, setPrevChats] = useState([]);
const [newChat, setNewChat] = useState(true);
const [allThreads, setAllThreads] = useState([]);
```

### Important state variables

| State        | Purpose                                                     |
| ------------ | ----------------------------------------------------------- |
| prompt       | Stores the current user input.                              |
| reply        | Stores the latest AI response.                              |
| currthreadId | Stores the ID of the currently selected conversation.       |
| loading      | Tracks whether the AI is generating a response.             |
| prevChats    | Stores messages of the currently opened conversation.       |
| newChat      | Identifies whether the user is starting a new conversation. |
| allThreads   | Stores the list of all previous conversations.              |

### Most important distinction

There are two different arrays:

**1. allThreads**

Contains the list of all conversations.

Example:

```js
[
    {
        threadId: "123",
        title: "Hello AI"
    },
    {
        threadId: "456",
        title: "Explain React"
    }
]
```

**2. prevChats**

Contains messages belonging to only the currently selected conversation.

Example:

```js
[
    {
        role: "user",
        content: "What is AI?"
    },
    {
        role: "assistant",
        content: "AI stands for Artificial Intelligence."
    }
]
```

Remember:

`allThreads` = All conversations.

`prevChats` = Messages of one selected conversation.

---

# 3. How Context API Connects Everything

Inside `App.jsx`:

```jsx
<Mycontext.Provider value={providervalues}>
    <Sidebar />
    <Chatwindow />
</Mycontext.Provider>
```

The Provider makes the states available to both Sidebar and Chatwindow.

Inside Sidebar:

```jsx
const {
    currthreadId,
    setcurrthreadId,
    prevChats,
    setPrevChats,
    allThreads,
    setAllThreads,
    setNewChat,
    setprompt,
    setreply
} = useContext(Mycontext);
```

`useContext()` allows Sidebar to access the states created in App.jsx.

This means Sidebar doesn't need to create another state for the same information.

Both Sidebar and Chatwindow can access and update shared states.

---

# 4. Fetching All Previous Conversations

This is one of the most important functions.

```jsx
const getAllThreads = async () => {
    try {
        const response = await fetch(
            "http://localhost:3000/api/thread"
        );

        const res = await response.json();

        const filteredData = res.map((thread) => ({
            threadId: thread.threadId,
            title: thread.title
        }));

        setAllThreads(filteredData);

    } catch (err) {
        console.log(err);
    }
};
```

Let's understand it line by line.

### Step 1: Send a GET request

```jsx
const response = await fetch(
    "http://localhost:3000/api/thread"
);
```

The frontend sends a GET request to the backend.

The corresponding backend route is:

```js
router.get("/thread", async (req, res) => {
    try {
        const threads = await Thread.find({})
            .sort({ updatedat: -1 });

        res.json(threads);

    } catch (err) {
        res.status(500).json({
            error: "failed to fetch threads"
        });
    }
});
```

Because this router is mounted using:

```js
app.use("/api", chatroutes);
```

The complete endpoint becomes:

`GET /api/thread`

### Step 2: Convert the response into JSON

```jsx
const res = await response.json();
```

The backend returns MongoDB documents.

We convert the HTTP response into JavaScript data.

### Step 3: Use map()

```jsx
const filteredData = res.map((thread) => ({
    threadId: thread.threadId,
    title: thread.title
}));
```

MongoDB returns complete documents containing:

- _id
- threadId
- title
- messages
- createdat
- updatedat

But the Sidebar only needs:

- threadId
- title

Therefore, `map()` creates a new array containing only the required information.

### Step 4: Update React state

```jsx
setAllThreads(filteredData);
```

This updates the `allThreads` state.

React automatically re-renders the component.

Now the previous conversation titles become visible in the Sidebar.

---

# 5. Understanding useEffect()

```jsx
useEffect(() => {
    getAllThreads();
}, [currthreadId]);
```

This is very important.

The dependency array contains:

```jsx
[currthreadId]
```

It means:

- When Sidebar first mounts, fetch all conversations.
- Whenever currthreadId changes, fetch all conversations again.

Why is this useful?

Suppose the user creates a new conversation and sends a message.

The current thread ID changes.

After the ID changes, useEffect runs again and fetches the latest conversation list from MongoDB.

This allows the Sidebar to refresh automatically.

Note: The new conversation is added to MongoDB when the backend saves the first message, not merely when the user clicks New Chat.

---

# 6. Creating a New Chat

Your function:

```jsx
const createNewChat = () => {
    setNewChat(true);

    setprompt("");
    setreply(null);

    setcurrthreadId(uuidv1());

    setPrevChats([]);
};
```

Let's understand the flow.

### Step 1

```jsx
setNewChat(true);
```

Tells the application that the user is starting a new conversation.

### Step 2

```jsx
setprompt("");
setreply(null);
```

Clears the existing input and AI response.

### Step 3

```jsx
setcurrthreadId(uuidv1());
```

Generates a new unique thread ID.

For example:

Previous thread ID:

`12345`

New thread ID:

`67890`

This ensures that the new conversation is separate from previous conversations.

### Step 4

```jsx
setPrevChats([]);
```

Clears the previous conversation messages from the Chatwindow.

Important:

At this stage, no new document is necessarily created in MongoDB.

The new conversation is normally saved when the user sends their first message.

---

# 7. Opening an Existing Conversation

Your function:

```jsx
const changeThread = async (newThreadId) => {
    setcurrthreadId(newThreadId);

    try {
        const response = await fetch(
            `http://localhost:3000/api/thread/${newThreadId}`
        );

        const res = await response.json();

        setPrevChats(res);

        setNewChat(false);
        setreply(null);

    } catch (err) {
        console.log(err);
    }
};
```

This function is responsible for restoring an old conversation.

### Step 1: Update the current thread ID

```jsx
setcurrthreadId(newThreadId);
```

The selected conversation becomes the current conversation.

### Step 2: Fetch its messages

```jsx
const response = await fetch(
    `http://localhost:3000/api/thread/${newThreadId}`
);
```

Suppose the user clicks a conversation with ID `12345`.

The request becomes:

`GET /api/thread/12345`

### Step 3: Backend retrieves the conversation

Your backend:

```js
router.get("/thread/:threadId", async (req, res) => {
    const { threadId } = req.params;

    try {
        const thread = await Thread.findOne({ threadId });

        if (!thread) {
            return res.status(404).json({
                error: "thread not found"
            });
        }

        res.json(thread.messages);

    } catch (error) {
        console.log(error);

        res.status(500).json({
            error: "thread not found"
        });
    }
});
```

Here:

```js
Thread.findOne({ threadId })
```

Finds the document having the requested thread ID.

Then:

```js
res.json(thread.messages);
```

Returns only the messages of that conversation.

### Step 4: Restore the messages

```jsx
setPrevChats(res);
```

The messages are stored in React state.

Chatwindow reads `prevChats` from Context and displays the old messages.

### Step 5: Mark it as an existing chat

```jsx
setNewChat(false);
```

This tells the application that the user is continuing an existing conversation rather than starting a new one.

---

# 8. Deleting a Conversation

Your function:

```jsx
const deleteThread = async (threadId) => {
    try {
        const response = await fetch(
            `http://localhost:3000/api/thread/${threadId}`,
            {
                method: "DELETE"
            }
        );

        const res = await response.json();

        setAllThreads((prev) =>
            prev.filter(
                (thread) => thread.threadId !== threadId
            )
        );

        if (threadId === currthreadId) {
            createNewChat();
        }

    } catch (err) {
        console.log(err);
    }
};
```

### Step 1: Send DELETE request

The frontend sends:

`DELETE /api/thread/:threadId`

### Step 2: Backend deletes the document

```js
const deletedThread = await Thread.findOneAndDelete({
    threadId: req.params.threadId
});
```

MongoDB searches for the matching thread ID and deletes that document.

### Step 3: Update the frontend

```jsx
setAllThreads((prev) =>
    prev.filter(
        (thread) => thread.threadId !== threadId
    )
);
```

Here, `filter()` creates a new array excluding the deleted conversation.

React updates the Sidebar immediately.

### Step 4: Handle the currently open conversation

```jsx
if (threadId === currthreadId) {
    createNewChat();
}
```

If the user deletes the conversation currently open in Chatwindow, the application creates a fresh chat instead.

Note: Your current JSX does not yet render a delete button. The function exists, but you need to connect it to a button or trash icon to use it from the UI.

---

# 9. Rendering the Previous Conversations

Your JSX:

```jsx
<ul className="history">

    {allThreads.map((thread) => (
        <li
            key={thread.threadId}
            onClick={() => changeThread(thread.threadId)}
        >
            {thread.title}
        </li>
    ))}

</ul>
```

Let's understand it.

### map()

```jsx
allThreads.map((thread) => ...)
```

Loops through every conversation stored in `allThreads`.

### key

```jsx
key={thread.threadId}
```

Gives every list item a unique identifier.

React uses keys to identify list items when updating the UI.

### onClick

```jsx
onClick={() => changeThread(thread.threadId)}
```

When the user clicks a title, the corresponding conversation ID is passed to `changeThread()`.

### Display title

```jsx
{thread.title}
```

Displays the conversation title.

---

# 10. Complete Application Flow

This is the most important part to remember.

## A. When the application opens

1. App.jsx creates the initial states.
2. Context Provider shares those states.
3. Sidebar mounts.
4. useEffect executes.
5. getAllThreads() sends a GET request.
6. Express receives the request.
7. MongoDB returns all conversation documents.
8. Frontend extracts threadId and title.
9. setAllThreads() updates the state.
10. Sidebar displays all conversation titles.

## B. When the user clicks an old conversation

1. User clicks a conversation title.
2. changeThread() receives its threadId.
3. currthreadId is updated.
4. Frontend sends GET `/api/thread/:threadId`.
5. Backend searches MongoDB using findOne().
6. Backend returns the messages array.
7. setPrevChats() updates the messages.
8. Chatwindow displays the selected conversation.

## C. When the user creates a new conversation

1. User clicks New Chat.
2. setNewChat(true).
3. Existing prompt and reply are cleared.
4. A new UUID is generated.
5. currthreadId is updated.
6. prevChats is cleared.
7. User sends the first message.
8. Backend creates a new MongoDB document.
9. The conversation becomes available in the Sidebar.

## D. When the user deletes a conversation

1. User triggers deleteThread().
2. Frontend sends DELETE request.
3. Backend deletes the MongoDB document.
4. Frontend removes the conversation from allThreads.
5. If it was the currently open conversation, a new chat is created.

---

# 11. Important Concepts Used in This Component

| Concept            | Where used                    | Why used                       |
| ------------------ | ----------------------------- | ------------------------------ |
| useContext()       | Accessing Mycontext           | Sharing states                 |
| useEffect()        | Fetching conversations        | Running side effects           |
| useState()         | In App.jsx                    | Managing application data      |
| async/await        | API functions                 | Handling asynchronous requests |
| fetch()            | API communication             | Sending HTTP requests          |
| map()              | Displaying and filtering data | Transforming arrays            |
| filter()           | Deleting conversations        | Removing an item               |
| UUID               | createNewChat()               | Generating unique IDs          |
| findOne()          | Backend                       | Finding one conversation       |
| findOneAndDelete() | Backend                       | Deleting one conversation      |

---

# 12. Interview Explanation

If someone asks:

**How did you implement the chat history sidebar in your AI application?**

You can explain:

"I implemented the Sidebar using React and Context API. I maintain two important states: allThreads, which stores the list of conversations, and prevChats, which stores messages belonging to the currently selected conversation.

When the component mounts, I use useEffect to fetch all conversation documents from my Express backend. The backend retrieves them from MongoDB, and I extract their thread IDs and titles to display in the sidebar.

When a user clicks an existing conversation, I send its thread ID to the backend, retrieve its messages, and update the prevChats state so that the Chatwindow displays the selected conversation.

For creating new conversations, I generate a unique UUID and reset the existing chat state. Conversations are persisted in MongoDB when the first message is sent.

I have also implemented a delete operation using a DELETE API, which removes the conversation from MongoDB and updates the frontend state."

---

# 13. Important Improvements to Consider

Your current implementation works, but these improvements will make it more reliable:

1. Check `response.ok` before parsing API responses.
2. Add a loading state while fetching conversations.
3. Add a confirmation before deleting a conversation.
4. Add a delete icon to each conversation.
5. Handle empty conversation history.
6. Prevent duplicate requests where possible.
7. Refresh the sidebar after successfully saving a new conversation rather than relying only on thread ID changes.

**Important backend correction:** In your single-thread GET route, always use `return` after sending a 404 response. Otherwise, execution may continue and attempt to send another response.

---

# Final Summary

The Sidebar is essentially a conversation manager.

It performs three major operations:

1. **READ:** Fetches all conversations and displays their titles.
2. **CREATE:** Generates a new thread ID and resets the current chat.
3. **DELETE:** Removes an existing conversation from MongoDB and the frontend.

The most important connection is:

React State → Fetch API → Express Route → MongoDB → Express Response → React State → UI Update.

This is the complete flow behind your Sidebar.





### Dynamic Chat Sorting

- Automatically sorts conversations based on their last updated date and time.
- Recently active conversations are moved to the top of the sidebar.
- Uses JavaScript's `.sort()` method in descending order (`b - a`) to display the newest conversations first.
- Keeps chat history organized and easily accessible.
