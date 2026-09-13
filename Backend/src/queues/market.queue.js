const { Queue } = require("bullmq");

const connection = {
    host: "localhost",
    port: 6379
};

const marketQueue = new Queue("market-refresh", {
    connection
});

const setupMarketScheduler = async () => {
    await marketQueue.upsertJobScheduler(
        "coingecko-refresh",
        {
            every: 10 * 60 * 1000
        },
        {
            name: "refresh-market",
            data: {}
        }
    );

    console.log("CoinGecko scheduler configured");
};

module.exports = {
    marketQueue,
    setupMarketScheduler
};