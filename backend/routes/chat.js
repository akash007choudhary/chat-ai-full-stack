const express = require("express");
const router = express.Router();
const { askAI } = require("../utils/askAI");
const { Thread } = require("../models/threads");
const auth = require("../middleware/auth");
const similaritySearch = require("../services/similaritySearch");

router.post("/test", auth, async (req, res) => {
  try {
    const thread = new Thread({
      threadId: "absxcbxzzbs",
      userId: req.userId,
      title: "testing the route",
    });

    const response = await thread.save();
    res.send(response);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "failed to save in db" });
  }
});
// get all threads
router.get("/thread", auth, async (req, res) => {
  try {
    const threads = await Thread.find({ userId: req.userId }).sort({
      updatedAt: -1,
    });
    // descednig order of updated at
    res.json(threads);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "failed to fetch threads " });
  }
});

// route to get a single thread ka mssage
router.get("/thread/:threadId", auth, async (req, res) => {
  const { threadId } = req.params;
  try {
    const thread = await Thread.findOne({
      threadId: threadId,
      userId: req.userId,
    });

    if (!thread) {
      return res.status(404).json({ error: "thread not found " });
    }
    res.json(thread.messages);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "thread not found " });
  }
});

router.delete("/thread/:threadId", auth, async (req, res) => {
  try {
    const deletedThread = await Thread.findOneAndDelete({
      threadId: req.params.threadId,
      userId: req.userId,
    });

    if (!deletedThread) {
      return res.status(404).json({ error: "Thread not found" });
    }

    res.json({ message: "Thread deleted successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Can't delete the chosen thread" });
  }
});

// curcial route
router.post("/chat", auth, async (req, res) => {
  const { threadId, message, documentId } = req.body;

  if (!threadId || !message) {
    return res.status(400).json({ error: "missing required fields" });
  }

  try {
    let thread = await Thread.findOne({ threadId, userId: req.userId });

    if (!thread) {
      // Check whether this thread ID already belongs to someone else
      const existingThread = await Thread.findOne({ threadId });
      if (existingThread) {
        return res.status(403).json({
          error: "You cannot access this conversation",
        });
      }
      // create a new thread in DB
      thread = new Thread({
        threadId,
        userId: req.userId,
        title: message,
        messages: [{ role: "user", content: message }],
      });
    } else {
      thread.messages.push({ role: "user", content: message });
    }

    let context = "";

    if (documentId) {
      const retrievedChunks = await similaritySearch(
        message,
        req.userId,
        documentId,
      );
      console.log("Retrieved Chunks:", retrievedChunks);
      console.log("Number of Chunks:", retrievedChunks.length);
      context = retrievedChunks.map((chunk) => chunk.chunkText).join("\n\n");
      console.log("FINAL PDF CONTEXT:", context);
    }

    const assistantReply = await askAI(message, context);

    thread.messages.push({ role: "assistant", content: assistantReply });
    thread.updatedAt = new Date();

    await thread.save();

    res.json({ reply: assistantReply });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "something went wrong" });
  }
});

module.exports = router;
