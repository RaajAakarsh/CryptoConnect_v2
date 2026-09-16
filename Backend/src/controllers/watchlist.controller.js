const {
    addToWatchlist,
    getUserWatchlist,
    removeFromWatchlist
} = require("../services/watchList.service");

const addCoin = async (req, res, next) => {
    try {
        const {
            coinGeckoId,
            symbol,
            name,
            binanceSymbol
        } = req.body;

        if (!coinGeckoId || !symbol || !name) {
            return res.status(400).json({
                message:
                    "coinGeckoId, symbol and name are required"
            });
        }

        const watchlistItem =
            await addToWatchlist({
                userId: req.user.userId,
                coinGeckoId,
                symbol,
                name,
                binanceSymbol
            });

        res.status(201).json(
            watchlistItem
        );
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message:
                    "Coin is already in watchlist"
            });
        }

        next(error);
    }
};

const getWatchlist = async (req, res, next) => {
    try {
        const watchlist =
            await getUserWatchlist(
                req.user.userId
            );

        res.status(200).json(watchlist);
    } catch (error) {
        next(error);
    }
};

const removeCoin = async (req, res, next) => {
    try {
        const item =
            await removeFromWatchlist(
                req.user.userId,
                req.params.coinGeckoId
            );

        if (!item) {
            return res.status(404).json({
                message:
                    "Coin is not in watchlist"
            });
        }

        res.status(200).json({
            message:
                "Coin removed from watchlist"
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    addCoin,
    getWatchlist,
    removeCoin
};