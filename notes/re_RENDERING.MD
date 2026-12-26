# React Re-rendering

### 1. What is Re-rendering?

Re-rendering means React runs a component again to update the UI when its state or relevant context value changes.

### 2. Example: PDF Upload in SigmaGPT

In `App.jsx`:

```jsx
const [documents, setDocuments] = useState([]);
```

- `documents` → Stores the current list of uploaded PDFs.
- `setDocuments` → Function used to update the document list.

### 3. How Does Re-rendering Happen?

Suppose the sidebar initially contains two PDFs:

```js
documents = [PDF1, PDF2];
```

After uploading a new PDF, we fetch the updated list from the backend:

```jsx
setDocuments([PDF1, PDF2, PDF3]);
```

React then:

1. Updates the `documents` state.
2. Detects that the state value has changed.
3. Re-renders components that use the updated state.
4. Updates the UI to display all three PDFs.

### 4. Role of Context API

We share `documents` and `setDocuments` through Context API.

This allows components like `Sidebar` and `DocumentUpload` to access the same state without passing props through multiple components.

### 5. Important Points

- `useState()` returns a state value and its updater function.
- Calling the state updater function can trigger re-rendering.
- Context API shares state between components.
- Components consuming an updated context value can re-render.
- Re-rendering does NOT mean refreshing the entire browser page.

### Remember

`useState()` → Stores data.

`setDocuments()` → Updates data.

State update → Triggers re-rendering.

`Context API` → Shares state between components.
