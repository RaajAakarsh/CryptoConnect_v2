const { redisClient } = require("../config/redis");
const MARKET_KEY = "market:coingecko";
const BINANCE_MARKET_KEY = "market:binance";
const BINANCE_MAPPING_KEY = "market:binance:mapping";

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

const setBinanceTicker = async (ticker) => {
    await redisClient.hSet(
        BINANCE_MARKET_KEY,
        ticker.symbol,
        JSON.stringify(ticker)
    );
};

const getBinanceTicker = async (symbol) => {
    const data = await redisClient.hGet(
        BINANCE_MARKET_KEY,
        symbol
    );

    if (!data) {
        return null;
    }

    return JSON.parse(data);
};

const getAllBinanceTickers = async () => {
    const data = await redisClient.hGetAll(
        BINANCE_MARKET_KEY
    );

    return Object.values(data).map(
        (ticker) => JSON.parse(ticker)
    );
};

const setBinanceMapping = async (mapping) => {
    await redisClient.set(
        BINANCE_MAPPING_KEY,
        JSON.stringify(mapping)
    );
};

const getBinanceMapping = async () => {
    const data = await redisClient.get(
        BINANCE_MAPPING_KEY
    );

    if (!data) {
        return null;
    }

    return JSON.parse(data);
};

module.exports = {
    MARKET_KEY,
    BINANCE_MARKET_KEY,
    BINANCE_MAPPING_KEY,
    setMarketData,
    getMarketData,
    setBinanceTicker,
    getBinanceTicker,
    getAllBinanceTickers,
    setBinanceMapping,
    getBinanceMapping
};