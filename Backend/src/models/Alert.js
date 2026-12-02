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
            required: true,
            validate: {
                validator: (value) =>
                    typeof value === "number" &&
                    Number.isFinite(value) &&
                    value > 0,
                message: "targetPrice must be a positive finite number"
            }
        },

        status: {
            type: String,
            enum: ["active", "paused", "triggered"],
            default: "active",
            index: true
        },

        triggered: {
            type: Boolean,
            default: false,
            index: true
        },

        triggeredAt: {
            type: Date,
            default: null
        },

        triggeredPrice: {
            type: Number,
            default: null
        }
    },
    {
        timestamps: true
    }
);

alertSchema.index({ user: 1, createdAt: -1 });
alertSchema.index({ status: 1, binanceSymbol: 1 });

module.exports = mongoose.model(
    "Alert",
    alertSchema
);