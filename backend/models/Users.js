const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true,
        unique: true
    },

    // "If the user is signing in with Google, don't ask for a password. Otherwise, a password must be provided."
    password: {
        type: String,
        default: null,
        required: function () {
        return !this.googleId;
    }
    },

    googleId: {
        type: String,
        default: null
    },

    profilePicture: {
        type: String,
        default: null
    }

}, { timestamps: true });


const User = mongoose.model("User", userSchema);

module.exports = User;