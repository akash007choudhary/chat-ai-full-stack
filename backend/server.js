require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const OpenAI = require("openai");
const app = express();
const cors = require("cors");
const port = 3000;
const bcrypt = require("bcryptjs");
const authroutes = require("./routes/auth");
const passport = require("./config/passport");
const askAI = require("./utils/askAI");
const { Messages } = require("openai/resources/chat/completions.js");
const cookieParser = require("cookie-parser");
const documentRoutes = require("./routes/documents");


const chatroutes = require("./routes/chat");
// cors and json are used when forntend is added to backend to parse the json file
app.use(express.json());
// CORS allows frontend and backend to communicate with cookies.
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));



app.use(cookieParser());
app.use("/api/documents", documentRoutes);
app.use(passport.initialize());
app.use("/api/auth", authroutes);

// Connect to MongoDB
async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB connected successfully!");
  } catch (error) {
    console.log("MongoDB connection error:", error);
  }
}
// Here, /api acts as a common prefix for all routes inside chatroutes.
// This means: Use chatroutes for all routes that start with /api.
app.use("/api", chatroutes);

// fornt end se post req se query string ayega thst go to the api end point
app.post("/test", async (req, res) => {
  try {
    const { messages } = req.body;
    console.log(req.body);

    const answer = await askAI(messages);

    res.json({ answer: answer });
    console.log(answer);
  } catch (error) {
    console.log(error);
    res.status(500).json({
      error: "ai request failed",
    });
  }
});
async function startserver() {
  await connectDB();
  app.listen(port, () => {
    console.log(`server running on ${port}`);
  });
};
startserver();
