const { redisClient } = require("../config/redis");

const MARKET_KEY = "market:coingecko";

const setMarketData = async (data) => {
    await redisClient.set(
        MARKET_KEY,
        JSON.stringify(data),
        {
            EX: 600
        }
    );
};

const getMarketData = async () => {
    const data = await redisClient.get(MARKET_KEY);

    if (!data) {
        return null;
    }

    return JSON.parse(data);
};

module.exports = {
    setMarketData,
    getMarketData
};