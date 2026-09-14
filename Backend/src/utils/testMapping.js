const {
    redisClient,
    connectRedis
} = require("../config/redis");

const {
    getMarketData
} = require("../services/marketCache.service");

const {
    buildBinanceMapping
} = require("../services/marketMapping.service");

const test = async () => {
    await connectRedis();

    const coins = await getMarketData();

    if (!coins) {
        throw new Error(
            "No CoinGecko market data found in Redis"
        );
    }

    const mapping =
        await buildBinanceMapping(coins);

    console.log(
        `CoinGecko coins: ${coins.length}`
    );

    console.log(
        `Binance mappings: ${mapping.length}`
    );

    console.log(
        mapping.slice(0, 20)
    );

    await redisClient.quit();
};

test().catch((error) => {
    console.error(error);
    process.exit(1);
});