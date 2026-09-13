require("dotenv").config();
const { Worker } = require("bullmq");
const { connectRedis } = require("../config/redis");

const {
    refreshMarketData,
} = require("../services/coinGeckoRefresh.service");

const connection = {
    host: "localhost",
    port: 6379,
};

const startWorker = async () => {
    await connectRedis();

    const marketWorker = new Worker(
        "market-refresh",
        async (job) => {
            console.log(
                `Processing market refresh job: ${job.name}`
            );

            await refreshMarketData();

            console.log(
                `Market refresh completed: ${job.id}`
            );
        },
        {
            connection
        }
    );

    marketWorker.on("completed", (job) => {
        console.log(`Job completed: ${job.id}`);
    });

    marketWorker.on("failed", (job, error) => {
        console.error(
            `Job failed: ${job?.id}`,
            error
        );
    });

    console.log("Market worker started");
};

startWorker();

console.log("Market worker started");