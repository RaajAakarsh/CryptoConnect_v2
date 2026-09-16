const {
    getMarketData,
    getBinanceMapping
} = require("../services/marketCache.service");

const getCoins = async (req, res, next) => {
    try {
        const coins = await getMarketData();
        const mapping = await getBinanceMapping();

        if (!coins) {
            return res.status(503).json({
                message: "Market data unavailable"
            });
        }

        const mappingByCoinId = new Map(
            (mapping || []).map((item) => [
                item.coinGeckoId,
                item.binanceSymbol
            ])
        );

        const enrichedCoins = coins.map((coin) => ({
            ...coin,
            binanceSymbol:
                mappingByCoinId.get(coin.id) || null
        }));

        res.json(enrichedCoins);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getCoins
};