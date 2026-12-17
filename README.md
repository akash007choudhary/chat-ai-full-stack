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
