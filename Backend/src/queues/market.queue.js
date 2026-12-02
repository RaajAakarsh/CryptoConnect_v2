const { Queue } = require("bullmq");
const { bullmqConnection } = require("../config/bullmq");

const marketQueue = new Queue("market-refresh", { // -------------------> queue name
    connection: bullmqConnection
});

const setupMarketScheduler = async () => {
    await marketQueue.upsertJobScheduler(
        "coingecko-refresh", // ----------------------> scheduler ID
        {
            every: 10 * 60 * 1000
            // every: 1000
        },
        {
            name: "refresh-market", // ----------------------> job name
            data: {},
            opts: {
                attempts: 3,
                backoff: {
                    type: "exponential",
                    delay: 5000
                }
            }
        }
    );

    console.log("CoinGecko scheduler configured");
};

module.exports = {
    marketQueue,
    setupMarketScheduler
};