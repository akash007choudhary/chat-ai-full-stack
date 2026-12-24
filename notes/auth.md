# SigmaGPT – Authentication System

## 1. Objective

The goal is to implement a complete authentication system in SigmaGPT that allows users to register and log in using two different methods:

1. Google Authentication (OAuth 2.0).
2. Traditional Email and Password Authentication.

The application should automatically create a new account when a user signs in for the first time.

For existing users, the application should authenticate them and take them to their personal dashboard.

### Expected Features

- Google Signup and Login.
- Email and Password Signup.
- Email and Password Login.
- Automatic account creation for new Google users.
- Logout functionality.
- Protected routes.
- Personal chat history for each user.

---

## 2. Understanding OAuth 2.0

OAuth 2.0 is an authorization framework that allows an application to interact with an external identity provider.

In our project, Google acts as the identity provider.

Instead of asking users to enter their Google password into SigmaGPT, we redirect them to Google's authentication system.

Google verifies their identity and provides information about the authenticated account to our backend.

### Basic Authentication Flow

1. User clicks Continue with Google.
2. SigmaGPT redirects the user to Google.
3. User selects their Google account.
4. Google authenticates the user.
5. Google redirects the user to our backend callback URL.
6. Passport processes the Google authentication response.
7. Backend checks whether the user already exists in MongoDB.
8. If the user is new, an account is created.
9. If the user already exists, the existing account is used.
10. User gets access to SigmaGPT.

---

## 3. Google Cloud Console Configuration

We use Google Cloud Console to create credentials that allow SigmaGPT to communicate with Google's authentication service.

### Step 1: Create a Google Cloud Project

1. Open Google Cloud Console.
2. Sign in using a Google account.
3. Open the project selector.
4. Click New Project.
5. Enter the project name: SigmaGPT.
6. Click Create.
7. Select the newly created project.

### Step 2: Configure Google Auth Platform

Open Google Auth Platform.

#### Branding

Configure the application information:

- App Name: SigmaGPT
- User Support Email: Your Gmail address.
- App Logo: Optional.

This information identifies the application when users encounter the Google sign-in screen.

#### Audience

Configure the application audience:

- Select External.
- Add your Gmail address under Test Users.
- Keep the application in Testing mode during development.

External allows users with different Google accounts to authenticate, subject to the app's publishing and testing restrictions.

### Step 3: Create OAuth Client

Navigate to:

Google Auth Platform → Clients → Create Client.

Select:

Application Type: Web Application

Client Name: SigmaGPT Web Client

Configure the following:

**Authorized JavaScript Origins**

http://localhost:5173

This represents our React frontend running through Vite.

**Authorized Redirect URIs**

http://localhost:3000/api/auth/google/callback

This is the backend endpoint where Google redirects users after authentication.

Important: This callback route must be implemented in our Express backend. Registering it in Google Cloud does not automatically create the route.

### Step 4: Obtain OAuth Credentials

After creating the OAuth client, Google provides:

1. Client ID
2. Client Secret

These credentials identify our application to Google.

The Client ID is used in the OAuth configuration.

The Client Secret must remain private and should only be used by the backend.

---

## 4. Backend Configuration

Our backend is built using Node.js and Express.

We decided to use CommonJS syntax (`require`) throughout the backend rather than ES Modules (`import`).

This keeps the authentication implementation consistent with our existing backend.

### Installed Packages

We installed the following authentication packages:

**Passport**

Passport is an authentication middleware for Node.js.

It helps implement different authentication strategies.

**passport-google-oauth20**

This package provides Google's OAuth 2.0 authentication strategy for Passport.

It handles communication with Google during the authentication process.

**bcryptjs**

Used for hashing passwords during traditional email/password registration.

Passwords should never be stored as plain text in MongoDB.

### Environment Variables

We added Google credentials to the backend `.env` file.

Variable names:

GOOGLE_CLIENT_ID

GOOGLE_CLIENT_SECRET

These variables allow the backend to access the OAuth credentials without hardcoding them into source files.

Security rules:

- Never expose the Client Secret in frontend code.
- Never upload `.env` to GitHub.
- Add `.env` to `.gitignore`.
- Keep production credentials separate from development credentials.

---

## 5. Passport Configuration

We created the following file:

backend/config/passport.js

Its responsibility is to configure Passport with the Google OAuth strategy.

The Google strategy requires:

- Client ID
- Client Secret
- Callback URL

The callback URL must match the redirect URI registered in Google Cloud Console.

### Understanding GoogleStrategy

The GoogleStrategy receives information from Google after successful authentication.

Its callback provides:

- accessToken
- refreshToken
- profile
- done

**accessToken:** Token provided by Google for authorized access.

**refreshToken:** Used to obtain new access tokens when applicable.

**profile:** Contains information about the authenticated Google account, such as Google ID, name, email and profile photo.

**done:** A Passport callback used to report success or failure.

We will use the Google profile information to find or create the corresponding user in MongoDB.

---

## 6. Authentication Methods in SigmaGPT

We decided to support two authentication methods.

### Method A: Google Authentication

When a user chooses Google Login:

1. Google authenticates the account.
2. Backend receives the Google profile.
3. Backend searches MongoDB using the Google ID.
4. If the user exists, the existing account is returned.
5. Otherwise, a new account is created.
6. The user is logged into SigmaGPT.

### Method B: Email and Password Authentication

When a user chooses normal Signup:

1. User enters their name.
2. User enters their email.
3. User creates a password.
4. Backend validates the information.
5. Password is hashed using bcryptjs.
6. User information is saved in MongoDB.

For subsequent logins:

1. User enters email and password.
2. Backend searches for the account.
3. bcryptjs compares the entered password with the stored hash.
4. If valid, the user is authenticated.

---

## 7. Important Security Considerations

### Password Security

Never store original passwords in MongoDB.

Use bcryptjs to hash passwords before saving them.

### Google Credentials

Keep the Google Client Secret inside the backend environment variables.

### User Authentication

A user should only access their own account and chat history.

We will implement authentication middleware to protect backend routes.

### Session Management

After successful authentication, the backend needs to establish a secure login session.

We plan to use a secure HTTP-only cookie-based authentication approach.

### Chat Privacy

Every chat thread must be associated with its owner's MongoDB user ID.

The backend must verify ownership before returning, updating or deleting a thread.

---

## 8. Current Project Structure

Our authentication-related backend structure will look like this:

backend/
│
├── config/
│   └── passport.js
│
├── models/
│   ├── threads.js
│   └── User.js
│
├── routes/
│   ├── chat.js
│   └── auth.js
│
├── middleware/
│   └── authMiddleware.js
│
├── utils/
│   └── askAI.js
│
├── .env
├── server.js
└── package.json

Some files are already present, while others will be created during the remaining implementation.

---

## 9. Remaining Implementation Steps

The Google Cloud configuration and initial backend setup are our starting point.

The remaining work is:

1. Complete the User model.
2. Finish Passport Google Strategy configuration.
3. Create authentication routes.
4. Configure Passport in the Express server.
5. Implement Google login and callback routes.
6. Implement normal email/password signup.
7. Implement normal email/password login.
8. Implement secure authentication sessions.
9. Create frontend Login and Signup pages.
10. Connect frontend authentication with backend APIs.
11. Implement logout.
12. Protect frontend routes.
13. Associate chat threads with authenticated users.
14. Restrict chat history access to the thread owner.
15. Test both authentication methods.

---

## 10. Technologies Used

| Technology              | Purpose                         |
| ----------------------- | ------------------------------- |
| Node.js                 | Backend runtime                 |
| Express.js              | Backend framework               |
| MongoDB                 | Database                        |
| Mongoose                | MongoDB object modelling        |
| Passport.js             | Authentication middleware       |
| passport-google-oauth20 | Google OAuth authentication     |
| bcryptjs                | Password hashing                |
| Google Cloud Console    | OAuth application configuration |
| OAuth 2.0               | Google authentication framework |
| React                   | Frontend                        |

---

## 11. Learning Outcomes

Through this implementation, I aim to understand:

- How OAuth 2.0 authentication works.
- How Google Login is integrated into a full-stack application.
- How Passport authentication strategies work.
- How to implement registration and login systems.
- How password hashing works.
- How to manage authentication sessions.
- How to protect backend APIs.
- How to implement user-specific database access.
- How to secure personal chat histories.

### Cross-Origin Requests (CORS)

A cross-origin request occurs when a frontend communicates with a backend running on a different origin (different protocol, domain, or port).

**Example in SigmaGPT:**

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3000`

Since both use different ports, they have different origins.

**CORS (Cross-Origin Resource Sharing):** A browser security mechanism that controls requests between different origins.

**Configuration:**

Backend:

```javascript
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));
```

Frontend:

```javascript
fetch(url, {
    credentials: "include"
});
```

- `credentials: true` allows the backend to support credential-based cross-origin requests.
- `credentials: "include"` tells the browser to include cookies in cross-origin fetch requests.

**Note:** Different origins do not always mean different sites. For example, two localhost URLs with different ports are cross-origin but generally same-site.


















# 🔐 Authentication System – SigmaGPT

SigmaGPT implements a secure authentication system that allows users to create accounts, log in, log out, and access their personal AI conversations.

The authentication system supports both traditional email/password authentication and Google OAuth.

## 🚀 Features Implemented

### 1. User Registration (Signup)

Users can create a new account by providing:

- Full Name
- Email Address
- Password
- Confirm Password

**Implementation:**

- React state management using `useState`.
- Form submission handled using `handleSignup()`.
- Password and confirm password validation.
- Backend API communication using `fetch()`.
- User information stored in MongoDB.
- Automatic login after successful registration, if the backend returns the authenticated user.

**Important code:**

```jsx
const [name, setName] = useState("");
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const [confirmPassword, setConfirmPassword] = useState("");
```

Password validation:

```jsx
if (password !== confirmPassword) {
    setError("Passwords do not match");
    return;
}
```

Signup API request:

```jsx
const response = await fetch(
    "http://localhost:3000/api/auth/signup",
    {
        method: "POST",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            name,
            email,
            password,
        }),
    }
);
```

### 2. User Login

Existing users can authenticate using their registered email and password.

**Implementation:**

- Email and password managed using React state.
- Login request sent to the Express backend.
- Backend validates user credentials.
- JWT authentication cookie is used for maintaining authentication.
- AuthContext updates the logged-in user's state.

**Important code:**

```jsx
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const [loading, setLoading] = useState(false);
const [error, setError] = useState("");
```

Login API request:

```jsx
const response = await fetch(
    "http://localhost:3000/api/auth/login",
    {
        method: "POST",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            email,
            password,
        }),
    }
);
```

After successful authentication:

```jsx
setUser(data.user);
```

This updates the authentication context and allows the application to display the user's chat interface.

### 3. Google OAuth Authentication

SigmaGPT also supports Google authentication.

Users can sign in or register through their Google accounts without manually entering their credentials into the application.

**Implementation:**

```jsx
const handleGoogleLogin = () => {
    window.location.href =
        "http://localhost:3000/api/auth/google";
};
```

**Authentication flow:**

1. User clicks Continue with Google.
2. Browser redirects to the backend Google authentication route.
3. Passport.js handles Google OAuth authentication.
4. Google authenticates the user.
5. Backend processes the authentication callback.
6. JWT is generated and returned through the authentication cookie.
7. User is redirected into the application.

### 4. JWT Authentication

JSON Web Token (JWT) is used to maintain authenticated user sessions.

JWT consists of three parts:

- Header – Contains token type and signing algorithm.
- Payload – Contains user-related claims.
- Signature – Verifies token authenticity.

**Authentication flow:**

```text
User Login
    |
    v
Backend Validates Credentials
    |
    v
JWT Generated
    |
    v
JWT Stored in HTTP-only Cookie
    |
    v
Browser Sends Cookie with Requests
    |
    v
Backend Verifies JWT
    |
    v
Protected Resources Accessible
```

**Important implementation details:**

- `credentials: "include"` allows cookies to be sent with cross-origin fetch requests.
- HTTP-only cookies help prevent JavaScript from directly accessing the authentication token.
- JWT verification allows the backend to identify authenticated users.

### 5. Authentication Context (AuthContext)

React Context API is used to manage authentication state globally.

Instead of passing user information through multiple components, AuthContext makes authentication data available throughout the application.

**Important code:**

```jsx
const { user, setUser } = useContext(AuthContext);
```

The application uses:

- `user` – Stores the currently authenticated user.
- `setUser` – Updates authentication state.
- `authLoading` – Tracks the initial authentication check.

This helps different components identify whether a user is logged in.

### 6. Authentication Persistence

When the application starts, it checks whether the user already has a valid authentication session.

The frontend communicates with:

```text
GET /api/auth/me
```

The backend verifies the authentication cookie and returns the authenticated user's information.

This allows users to remain logged in even after refreshing the browser, as long as their authentication session remains valid.

### 7. Logout Functionality

Users can securely log out of their accounts.

**API endpoint:**

```text
POST /api/auth/logout
```

The frontend sends a request with:

```jsx
fetch("http://localhost:3000/api/auth/logout", {
    method: "POST",
    credentials: "include"
});
```

The backend clears the authentication cookie, ending the authenticated session.

### 8. Password Visibility Toggle

Login and Signup forms include an eye icon that allows users to show or hide their passwords.

**Implementation using React state:**

```jsx
const [showPassword, setShowPassword] = useState(false);
```

Password input:

```jsx
<input
    type={showPassword ? "text" : "password"}
    value={password}
    onChange={(e) => setPassword(e.target.value)}
/>
```

Toggle button:

```jsx
<span onClick={() => setShowPassword(!showPassword)}>
    <i className={
        showPassword
            ? "fa-solid fa-eye-slash"
            : "fa-solid fa-eye"
    }></i>
</span>
```

The same functionality is implemented separately for the confirm password field.

### 9. React Router Navigation

React Router DOM manages navigation between Login, Signup, and the main application.

**Important imports:**

```jsx
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";
```

Example routes:

```jsx
<Routes>
    <Route
        path="/login"
        element={user ? <Navigate to="/" /> : <Login />}
    />

    <Route
        path="/signup"
        element={user ? <Navigate to="/" /> : <Signup />}
    />

    <Route
        path="/"
        element={
            user ? <ChatApplication /> : <Navigate to="/login" />
        }
    />
</Routes>
```

**Important concepts:**

- `BrowserRouter` enables client-side routing.
- `Routes` contains application routes.
- `Route` maps URLs to React components.
- `useNavigate()` allows navigation programmatically.
- `Navigate` redirects users based on authentication status.

### 10. Form Validation and Error Handling

The authentication forms include basic client-side validation and API error handling.

Implemented features:

- Required field validation.
- Email input validation through HTML input types.
- Password confirmation validation.
- Error messages for failed authentication.
- Loading indicators during API requests.
- Network error handling using `try-catch-finally`.

Example:

```jsx
try {
    // API request

} catch (err) {
    console.log(err);
    setError("Unable to connect to server");

} finally {
    setLoading(false);
}
```

---

## 🛠️ Technologies Used

| Technology       | Purpose                        |
| ---------------- | ------------------------------ |
| React.js         | Login and Signup interfaces    |
| React Hooks      | State and component management |
| Context API      | Global authentication state    |
| React Router DOM | Page navigation                |
| Node.js          | Backend runtime                |
| Express.js       | Authentication API routes      |
| MongoDB          | User data storage              |
| Mongoose         | MongoDB object modelling       |
| JWT              | Token-based authentication     |
| Passport.js      | Google OAuth integration       |
| Google OAuth 2.0 | Google account authentication  |
| CSS              | Authentication page styling    |
| Font Awesome     | Password visibility icons      |

---

## 🔄 Overall Authentication Architecture

```text
             REACT FRONTEND
                   |
          ---------------------
          |                   |
       Login.jsx           Signup.jsx
          |                   |
          ---------------------
                   |
              AuthContext
                   |
              React Router
                   |
                   v
             EXPRESS BACKEND
                   |
          ---------------------
          |                   |
      Auth Routes       Google OAuth
          |                   |
          |               Passport.js
          |                   |
          ---------------------
                   |
             JWT Generation
                   |
             HTTP-only Cookie
                   |
                   v
                MongoDB
                   |
             User Collection
```

---

## 🎯 Key Learning Outcomes

Through implementing authentication in SigmaGPT, I gained practical experience with:

1. Building authentication interfaces using React.
2. Managing application-wide state using Context API.
3. Implementing REST API communication.
4. Understanding JWT-based authentication.
5. Working with HTTP cookies and browser credentials.
6. Integrating Google OAuth using Passport.js.
7. Implementing protected routes using React Router.
8. Managing user registration and login.
9. Handling authentication errors and loading states.
10. Connecting frontend authentication with a MongoDB-backed application.

---

## 🔒 Security Considerations

- Authentication tokens are maintained using HTTP-only cookies.
- Passwords should be securely hashed before database storage.
- Backend authentication middleware should verify JWTs before granting access to protected resources.
- User-specific database operations must verify ownership.
- Production deployment should use HTTPS and appropriately configured cookie settings.
- Authentication endpoints should have rate limiting and input validation.

---

**Project:** SigmaGPT – AI-Powered Conversational Assistant

**Module:** User Authentication and Authorization

**Status:** Implemented and tested locally.
