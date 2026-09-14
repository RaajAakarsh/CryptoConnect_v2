const mongoose = require("mongoose");

const watchlistSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        coinGeckoId: {
            type: String,
            required: true
        },

        symbol: {
            type: String,
            required: true
        },

        name: {
            type: String,
            required: true
        },

        binanceSymbol: {
            type: String,
            default: null
        }
    },
    {
        timestamps: true
    }
);

watchlistSchema.index(
    {
        user: 1,
        coinGeckoId: 1
    },
    {
        unique: true
    }
);

module.exports = mongoose.model(
    "Watchlist",
    watchlistSchema
);