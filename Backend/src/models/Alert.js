const mongoose = require("mongoose");

const alertSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        coinGeckoId: {
            type: String,
            required: true,
            index: true
        },

        symbol: {
            type: String,
            required: true
        },

        binanceSymbol: {
            type: String,
            required: true,
            index: true
        },

        condition: {
            type: String,
            enum: ["above", "below"],
            required: true
        },

        targetPrice: {
            type: Number,
            required: true
        },

        triggered: {
            type: Boolean,
            default: false,
            index: true
        },

        triggeredAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "Alert",
    alertSchema
);