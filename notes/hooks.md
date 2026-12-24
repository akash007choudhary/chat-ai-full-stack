
# React Hooks

## 1. What are Hooks?

Hooks are special functions provided by React that allow functional components to use React features.

In simple words, Hooks give extra abilities to our components, such as:

- Remembering data.
- Updating the screen when data changes.
- Fetching data from a server.
- Sharing data between components.

**Examples:** `useState()`, `useEffect()`, `useContext()`, `useRef()`.

## 2. useState() Hook

`useState()` is a Hook that allows a component to remember a value and update it whenever required.

### Example:

```jsx
import { useState } from "react";

function Counter() {
    const [count, setCount] = useState(0);

    return (
        <div>
            <h1>{count}</h1>
            <button onClick={() => setCount(count + 1)}>
                Increase
            </button>
        </div>
    );
}

export default Counter;
```

### Explanation:

- `useState(0)` creates a state variable with an initial value of 0.
- `count` stores the current value.
- `setCount` is used to change the value of count.
- When the button is clicked, the value increases by 1.
- React automatically updates the screen with the new value.

### Syntax:

```jsx
const [variable, setVariable] = useState(initialValue);
```

## 3. Other Common Hooks

| Hook             | Use                                                                                            |
| ---------------- | ---------------------------------------------------------------------------------------------- |
| `useState()`   | Stores data and updates the screen when data changes.                                          |
| `useEffect()`  | Runs code when certain values change or when a component loads.                                |
| `useContext()` | Allows components to share data without passing it through every component.                    |
| `useRef()`     | Stores a value or accesses an HTML element without causing a re-render when its value changes. |

## 4. Why do we use Hooks?

Hooks make it easier to manage data and perform different tasks inside functional components.

For example, in a ChatGPT application:

- `useState()` stores the user's message.
- `useEffect()` can fetch previous chats from the backend.
- `useContext()` can share user information between components.
- `useRef()` can access the message input box.

## 5. Important Rules of Hooks

1. Always call Hooks at the top level of a component.
2. Do not call Hooks inside loops or conditions.
3. Hooks should be used inside React functional components or custom Hooks.

**Remember:** Hooks are special functions that allow functional components to use React features.
