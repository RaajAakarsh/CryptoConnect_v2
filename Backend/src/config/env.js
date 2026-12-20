require("dotenv").config();

const env = {
    PORT: Number(process.env.PORT) || 3000,

DB_URL: process.env.DB_URL,

    JWT_SECRET: process.env.JWT_SECRET,

    REDIS_CONNECTION_URL:
        process.env.REDIS_CONNECTION_URL || "redis://localhost:6379",

    COINGECKO_URL:
        process.env.COINGECKO_URL,

    COINGECKO_API_KEY:
        process.env.COINGECKO_API_KEY,

    BINANCE_EXCHANGE_INFO_URL:
        process.env.BINANCE_EXCHANGE_INFO_URL,

    BINANCE_WS_URL:
        process.env.BINANCE_WS_URL,

    MARKET_COIN_LIMIT:
        Number(process.env.MARKET_COIN_LIMIT) || 250,

    METRICS_PORT: Number(process.env.METRICS_PORT) || 9101,

    GEMINI_API_KEY: process.env.GEMINI_API_KEY,

    GEMINI_MODEL: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
};

module.exports = env;