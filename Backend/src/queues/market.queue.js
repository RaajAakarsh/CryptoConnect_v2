const { Queue } = require("bullmq");
const { bullmqConnection } = require("../config/bullmq");

const marketQueue = new Queue("market-refresh", {
    connection: bullmqConnection
});

const setupMarketScheduler = async () => {
    await marketQueue.upsertJobScheduler(
        "coingecko-refresh",
        {
            // every: 10 * 60 * 1000
            every: 1000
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