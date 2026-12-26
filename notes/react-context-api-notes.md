# React Context API -- Complete Notes

## 1. What is Context API?

**Context API is a built-in feature of React that lets us share data
between multiple components without passing props manually through every
component in between.**

For example, imagine that the `App` component has a username, and a
deeply nested `User` component needs to display it.

Without Context API, we may have to pass the username through components
that do not even use it. Context API helps us avoid this unnecessary
passing of props.

### When is it useful?

Context is useful for data that many components need, such as:

-   Logged-in user information
-   Dark or light theme
-   Language preference
-   Authentication status

------------------------------------------------------------------------

## 2. First understand Prop Drilling

**Prop drilling means passing data from a parent component to a deeply
nested child through intermediate components, even when those
intermediate components do not need the data.**

Suppose the component structure is:

``` text
App
 └── Navbar
      └── Profile
           └── User
```

The `App` component has the username, but only `User` needs it.

### Without Context API: using props

**App.jsx**

``` jsx
import Navbar from "./Navbar";

function App() {
    const username = "Akash";

    return <Navbar username={username} />;
}

export default App;
```

**Navbar.jsx**

``` jsx
import Profile from "./Profile";

function Navbar({ username }) {
    return <Profile username={username} />;
}

export default Navbar;
```

**Profile.jsx**

``` jsx
import User from "./User";

function Profile({ username }) {
    return <User username={username} />;
}

export default Profile;
```

**User.jsx**

``` jsx
function User({ username }) {
    return <h1>Hello {username}</h1>;
}

export default User;
```

Output:

``` text
Hello Akash
```

### What is the problem?

-   `App` has the username.
-   `Navbar` receives it but does not use it.
-   `Profile` receives it but does not use it.
-   Only `User` needs the username.
-   Still, we pass the username through every intermediate component.

This is called **Prop Drilling**.

------------------------------------------------------------------------

## 3. Solve Prop Drilling with Context API

With Context API, we can make a value available to components inside a
Provider. The intermediate components do not need to receive or forward
that value as props.

There are three main steps:

1.  Create a Context.
2.  Provide the value.
3.  Read the value in the component that needs it.

### Step 1: Create a Context

Create a file named `MyContext.jsx`.

``` jsx
import { createContext } from "react";

export const MyContext = createContext("");
```

Explanation:

-   `createContext` is a function provided by React.
-   `createContext()` creates a Context object.
-   `MyContext` stores that Context object.
-   `""` is the default value. It is used when a component reads this
    Context without a matching Provider above it.

The default value is not the value we are sharing in the example below.
The Provider supplies that value.

### Step 2: Provide the value

**App.jsx**

``` jsx
import { MyContext } from "./MyContext";
import Navbar from "./Navbar";

function App() {
    const username = "Akash";

    return (
        <MyContext.Provider value={username}>
            <Navbar />
        </MyContext.Provider>
    );
}

export default App;
```

Understand this part:

``` jsx
<MyContext.Provider value={username}>
    <Navbar />
</MyContext.Provider>
```

-   `Provider` makes a Context value available to components rendered
    inside it.
-   `value={username}` is the value being shared.
-   `Navbar` and its descendants are inside the Provider.
-   We do not need to pass `username` to `Navbar` as a prop.

### Step 3: Read the value using `useContext`

The deeply nested `User` component can read the value directly.

**User.jsx**

``` jsx
import { useContext } from "react";
import { MyContext } from "./MyContext";

function User() {
    const username = useContext(MyContext);

    return <h1>Hello {username}</h1>;
}

export default User;
```

Output:

``` text
Hello Akash
```

`useContext(MyContext)` reads the value from the nearest matching
Provider above this component.

**Important:** `Navbar` and `Profile` still render the `User` component,
but they do not need to receive or forward the username.

------------------------------------------------------------------------

## 4. How can we pass multiple values through one Context?

We do not need to create a separate Context for every variable. We can
pass an object containing multiple values through the Provider.

Suppose we want to share:

-   Username
-   Age
-   Email

### Step 1: Create Context

**MyContext.jsx**

``` jsx
import { createContext } from "react";

export const MyContext = createContext(null);
```

Here, `null` is the default value.

### Step 2: Pass multiple values

**App.jsx**

``` jsx
import { MyContext } from "./MyContext";
import Navbar from "./Navbar";

function App() {
    const username = "Akash";
    const age = 20;
    const email = "akash@gmail.com";

    return (
        <MyContext.Provider value={{ username, age, email }}>
            <Navbar />
        </MyContext.Provider>
    );
}

export default App;
```

Understand this:

``` jsx
value={{ username, age, email }}
```

The outer braces mean that we are writing a JavaScript expression in
JSX.

The inner braces create a JavaScript object.

It is equivalent to:

``` jsx
value={{
    username: username,
    age: age,
    email: email
}}
```

### Step 3: Access multiple values

**Navbar.jsx**

``` jsx
import { useContext } from "react";
import { MyContext } from "./MyContext";

function Navbar() {
    const { username, age, email } = useContext(MyContext);

    return (
        <>
            <h1>{username}</h1>
            <h2>{age}</h2>
            <h3>{email}</h3>
        </>
    );
}

export default Navbar;
```

Output:

``` text
Akash
20
akash@gmail.com
```

This line:

``` jsx
const { username, age, email } = useContext(MyContext);
```

uses **object destructuring** to extract the three properties from the
object returned by `useContext()`.

You can also write it without destructuring:

``` jsx
const data = useContext(MyContext);

console.log(data.username);
console.log(data.age);
console.log(data.email);
```

------------------------------------------------------------------------

## 5. Can we pass `useState` through Context?

**Yes.** We can share both a state value and its setter function through
Context.

This allows one component to update state that is stored in another
component, such as `App`.

### Example: Share and update a username

**App.jsx**

``` jsx
import { useState } from "react";
import { MyContext } from "./MyContext";
import Navbar from "./Navbar";

function App() {
    const [username, setUsername] = useState("Akash");

    return (
        <MyContext.Provider value={{ username, setUsername }}>
            <Navbar />
        </MyContext.Provider>
    );
}

export default App;
```

Here:

-   `username` stores the current state value.
-   `setUsername` updates that value.
-   Both are shared through the Context Provider.

**Navbar.jsx**

``` jsx
import { useContext } from "react";
import { MyContext } from "./MyContext";

function Navbar() {
    const { username, setUsername } = useContext(MyContext);

    return (
        <>
            <h1>{username}</h1>

            <button onClick={() => setUsername("Rahul")}>
                Change Username
            </button>
        </>
    );
}

export default Navbar;
```

### What happens when we click the button?

1.  Initially, `username` is `"Akash"`.
2.  We click the button.
3.  `setUsername("Rahul")` updates the state in `App`.
4.  React renders the affected components again.
5.  The Provider supplies the updated Context value.
6.  Components using this Context receive the updated value.

Output before clicking:

``` text
Akash
[Change Username]
```

Output after clicking:

``` text
Rahul
[Change Username]
```

**Remember:** Context itself does not automatically manage changing
state. We commonly combine it with `useState` when we want to share data
that can change.

------------------------------------------------------------------------

## 6. Why is it called Context API?

Let's understand the name.

### Context

Context means the information or environment made available to
components in a particular part of the component tree.

For example, if a Provider shares a username, components inside it can
read that username.

### API

API stands for **Application Programming Interface**.

It means a set of functions and features that lets us use or interact
with something.

React provides functions and features such as:

-   `createContext()` -- creates a Context.
-   `Provider` -- makes a value available to child components.
-   `useContext()` -- reads the Context value.

Therefore, it is called **Context API** because React provides a set of
features for sharing and accessing data through Context.

------------------------------------------------------------------------

## 7. Important terms to remember

  -----------------------------------------------------------------------
  Term                                Meaning
  ----------------------------------- -----------------------------------
  `createContext()`                   Creates a Context object.

  `Provider`                          Makes a Context value available to
                                      components inside it.

  `value`                             The data supplied by the Provider.

  `useContext()`                      Reads the value from the nearest
                                      matching Provider.

  Default value                       The fallback value used when there
                                      is no matching Provider above the
                                      component.

  Prop Drilling                       Passing props through intermediate
                                      components that do not need them.

  `useState()`                        Manages state that can change over
                                      time.
  -----------------------------------------------------------------------

### Data flow

``` text
             createContext()
                    |
              Context Created
                    |
              Provider
                    |
             Shares a value
                    |
          ---------------------
          |                   |
        Navbar             Dashboard
          |                   |
        Profile               User
          |                   |
          ---------------------
                    |
              useContext()
                    |
             Reads the value
```

------------------------------------------------------------------------

## 8. Props vs Context API

  -----------------------------------------------------------------------
  Props                               Context API
  ----------------------------------- -----------------------------------
  Passes data from a parent to a      Shares data with components inside
  child.                              a Provider.

  Data is passed explicitly through   Components can read the value using
  component parameters.               `useContext()`.

  Can cause prop drilling when data   Helps avoid unnecessary prop
  passes through many intermediate    drilling.
  components.                         

  Useful for direct parent-child      Useful when many components need
  communication.                      the same data.
  -----------------------------------------------------------------------

**Simple way to remember:**

-   **Props:** Pass data manually from parent to child.
-   **Context API:** Share data with components inside a Provider
    without manually passing props through every level.

------------------------------------------------------------------------

## 9. Can we create multiple Contexts?

Yes. We can create separate Contexts for different types of shared data.

For example:

``` jsx
export const UserContext = createContext(null);
export const ThemeContext = createContext("light");
export const AuthContext = createContext(null);
```

We can use separate Providers for these Contexts.

For example:

``` jsx
<UserContext.Provider value={user}>
    <ThemeContext.Provider value={theme}>
        <AuthContext.Provider value={authData}>
            <App />
        </AuthContext.Provider>
    </ThemeContext.Provider>
</UserContext.Provider>
```

A component can read the Contexts it needs using `useContext()`.

------------------------------------------------------------------------

## 10. Quick revision

Remember these points:

1.  Context API is a built-in React feature.
2.  It helps avoid unnecessary Prop Drilling.
3.  `createContext()` creates a Context object.
4.  `Provider` shares a value with components inside it.
5.  `useContext()` reads the shared value.
6.  We can pass multiple values as an object.
7.  We can share `useState` values and setter functions through Context.
8.  A component reads the value from its nearest matching Provider.
9.  We can create multiple Contexts, such as UserContext and
    ThemeContext.

### Interview question: What is Context API?

**Answer:** Context API is a built-in feature of React that allows us to
share data between multiple components without passing props manually
through every intermediate component. It helps solve the problem of Prop
Drilling. We create a Context using `createContext()`, provide data
using a Provider, and access it using `useContext()`.
