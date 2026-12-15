const mongoose = require("mongoose");

// Message Schema – Stores individual messages (user and AI).
const messageSchema = new mongoose.Schema({
    role:{
        type: String,
        enum: ["user", "assistant"],
        required: true
    },
    content:{
        type: String,
        required: true
    },
    timestamp:{
        type: Date,
        default: Date.now
    }
});

// Thread Schema – Stores an entire conversation, including all its messages
const threadSchema= new mongoose.Schema({
    threadId:{
        type: String,
        required: true,
        unique: true
    },
    title:{
        type: String,
        default: "New Chat"
    },
    messages:[messageSchema],
    createdat:{
        type: Date,
        default: Date.now
    },
    updatedat:{
        type: Date,
        default: Date.now
    },
});
const Thread = mongoose.model("Thread", threadSchema);
module.exports={Thread ,threadSchema,messageSchema};
