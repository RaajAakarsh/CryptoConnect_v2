const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        firstname: {
            type: String,
            required: true,
            trim: true
        },

        password: {
            type: String,
            required: true
        },

        city: {
            type: String,
            trim: true
        },

        watchedCoins: [
            {
                type: String
            }
        ]
    },
    {
        timestamps: true
    }
);

const User = mongoose.model("User", userSchema);

module.exports = User;