const Watchlist = require("../models/WatchList");

const addToWatchlist = async ({
    userId,
    coinGeckoId,
    symbol,
    name,
    binanceSymbol
}) => {
    return Watchlist.create({
        user: userId,
        coinGeckoId,
        symbol,
        name,
        binanceSymbol
    });
};

const getUserWatchlist = async (userId) => {
    return Watchlist.find({
        user: userId
    }).sort({
        createdAt: -1
    });
};

const removeFromWatchlist = async (
    userId,
    coinGeckoId
) => {
    return Watchlist.findOneAndDelete({
        user: userId,
        coinGeckoId
    });
};

module.exports = {
    addToWatchlist,
    getUserWatchlist,
    removeFromWatchlist
};