const { redisClient } = require("../config/redis");

const MARKET_CHANNEL = "market:ticker";

const publishTicker = async (ticker) => {
    await redisClient.publish(
        MARKET_CHANNEL,
        JSON.stringify(ticker)
    );
};

module.exports = {
    MARKET_CHANNEL,
    publishTicker
};