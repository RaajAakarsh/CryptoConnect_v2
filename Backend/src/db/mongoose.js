const mongoose = require("mongoose");
const {DB_URL} = require("../config/env");

const connectDB = async () => {
    try {
        await mongoose.connect(DB_URL);

        console.log("Connected to MongoDB");
    } catch (error) {
        console.error("MongoDB connection error:", error);
        process.exit(1);
    }
};

module.exports = connectDB;