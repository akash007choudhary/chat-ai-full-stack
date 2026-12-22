
# JWT (JSON Web Token)

## 1. What is JWT?

JWT stands for **JSON Web Token**.

- It is used to identify authenticated users whenever they make requests to our backend.
- We don't want users to log in every time they perform an operation.
- JWT helps the backend recognise users in subsequent requests.

### How does it work?

1. User logs in.
2. Backend generates a JWT.
3. JWT is stored in the browser (inside a cookie in our project).
4. Browser automatically sends the cookie with matching requests.
5. Backend verifies the JWT and identifies the user.

---

## 2. Three Parts of JWT

A JWT consists of three parts separated by dots (`.`).

```text
HEADER.PAYLOAD.SIGNATURE
```

### A. Header

Contains information about the token:

- Token type (JWT).
- Algorithm used for signing (e.g., HS256).

### B. Payload

Contains the information we want to store in the token.

Example:

```javascript
{
    userId: "12345"
}
```

It tells our backend which user the token belongs to.

### C. Signature

- Used to verify that the token has not been modified.
- Generated using the Header, Payload and Secret Key.
- Helps ensure the token's authenticity and integrity.

**Important:** JWT is encoded, not encrypted. Anyone possessing the token can generally read its payload. Never store passwords or sensitive information inside it.

---

## 3. Important JWT Functions

We use the `jsonwebtoken` npm package.

Installation:

```bash
npm install jsonwebtoken
```

Import:

```javascript
const jwt = require("jsonwebtoken");
```

### A. jwt.sign()

Used to generate a JWT.

```javascript
const token = jwt.sign(
    { userId: user._id },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
);
```

It takes three arguments:

| Argument | Meaning                            |
| -------- | ---------------------------------- |
| First    | Data to store in the payload       |
| Second   | Secret key used to sign the token  |
| Third    | Token configuration (expiry, etc.) |

### B. jwt.verify()

Used to verify whether a JWT is valid.

```javascript
const decoded = jwt.verify(token, process.env.JWT_SECRET);
```

It checks:

- Whether the signature is valid.
- Whether the token has expired.

If valid, it returns the decoded payload.

If invalid or expired, it throws an error.

We generally use `jwt.verify()` inside authentication middleware to protect backend routes.

---

# 4. JWT Implementation in SigmaGPT (Google Login)

### Step 1: Google Callback Route

```javascript
router.get(
    "/google/callback",
    passport.authenticate("google", {
        session: false,
        failureRedirect: "http://localhost:5173/login"
    }),
```

- Google redirects the user to this callback route after authentication.
- Passport verifies the Google authentication response.
- `session: false` means we don't want Passport to manage authentication using sessions because we're using JWT.
- If authentication fails, the user is redirected to the login page.

### Step 2: Generate JWT

```javascript
(req, res) => {

    const token = jwt.sign(
        { userId: req.user._id },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );
```

After successful Google authentication, Passport provides the authenticated user through:

```javascript
req.user
```

Now we generate a JWT.

| Code                       | Meaning                                     |
| -------------------------- | ------------------------------------------- |
| `userId: req.user._id`   | Stores the user's MongoDB ID in the payload |
| `process.env.JWT_SECRET` | Secret key used to sign the token           |
| `expiresIn: "7d"`        | Token expires after 7 days                  |

**Why store userId?**

Whenever the user sends another request, our backend needs to identify which user is making that request.

### Step 3: Store JWT in Cookie

```javascript
res.cookie("token", token, {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000
});
```

We store the generated JWT inside the browser's cookie.

| Property            | Meaning                                          |
| ------------------- | ------------------------------------------------ |
| `token`           | Cookie name                                      |
| `httpOnly: true`  | JavaScript cannot directly access the cookie     |
| `secure: false`   | Allows HTTP connections during local development |
| `sameSite: "lax"` | Provides some CSRF protection                    |
| `maxAge`          | Cookie expires after 7 days                      |

**How cookies work:**

1. Server sends a cookie to the browser.
2. Browser stores the cookie.
3. Browser automatically attaches it to matching requests.
4. Backend receives the cookie and can verify the JWT stored inside it.

### Step 4: Redirect to Frontend

```javascript
res.redirect("http://localhost:5173");
```

Finally, the user is redirected to our React application.

The user has successfully logged into SigmaGPT!

---

# 5. Complete Authentication Flow

```text
       USER CLICKS GOOGLE LOGIN
                  |
                  v
          PASSPORT + GOOGLE
                  |
                  v
       GOOGLE VERIFIES USER
                  |
                  v
          GOOGLE CALLBACK
                  |
                  v
       PASSPORT PROVIDES USER
              (req.user)
                  |
                  v
             JWT.SIGN()
                  |
                  v
           JWT GENERATED
                  |
                  v
          STORE JWT IN COOKIE
                  |
                  v
          REDIRECT TO REACT
                  |
                  v
            USER LOGGED IN
                  |
                  v
        USER MAKES NEW REQUEST
                  |
                  v
       COOKIE AUTOMATICALLY SENT
                  |
                  v
             JWT.VERIFY()
                  |
                  v
        BACKEND IDENTIFIES USER
```

---

# 6. Important Interview Questions

| Question                           | Answer                                                  |
| ---------------------------------- | ------------------------------------------------------- |
| Full form of JWT?                  | JSON Web Token                                          |
| How many parts does JWT have?      | Three: Header, Payload, Signature                       |
| What is the payload?               | Contains user information.                              |
| What is the signature?             | Verifies token authenticity and integrity.              |
| What is `jwt.sign()`?            | Generates a signed JWT.                                 |
| What is `jwt.verify()`?          | Verifies a JWT.                                         |
| Why do we use JWT?                 | To identify authenticated users in subsequent requests. |
| Where do we store JWT in SigmaGPT? | HTTP-only cookie.                                       |
| What happens when JWT expires?     | User needs to authenticate again.                       |
| Is JWT encrypted?                  | No, it is encoded and signed by default.                |

---

# 7. Important Concepts to Remember

| Technology   | Responsibility                                            |
| ------------ | --------------------------------------------------------- |
| Google OAuth | Verifies the user's Google identity                       |
| Passport     | Handles Google authentication                             |
| JWT          | Helps backend recognise authenticated users               |
| Cookie       | Stores JWT in browser and sends it with matching requests |
| Middleware   | Verifies JWT before allowing access to protected routes   |
| bcrypt       | Hashes and compares passwords                             |

**Our SigmaGPT authentication flow:**

Google OAuth → Passport → JWT Generation → HTTP-only Cookie → JWT Verification → Protected Routes.
