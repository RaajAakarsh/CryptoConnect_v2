const {
    getMarketData
} = require("../services/marketCache.service");

const getCoins = async (req, res, next) => {
    try {
        const data = await getMarketData();

        if (!data) {
            return res.status(503).json({
                message: "Market data is temporarily unavailable"
            });
        }

        res.status(200).json(data);

    } catch (error) {
        next(error);
    }
};

module.exports = {
    getCoins
};