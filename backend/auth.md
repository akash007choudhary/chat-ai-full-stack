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
