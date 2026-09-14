const { createClient } = require("redis");
const { REDIS_CONNECTION_URL } = require("./env");

const redisClient = createClient({
    url: REDIS_CONNECTION_URL
});

redisClient.on("error", (error) => {
    console.error("Redis Client Error:", error);
});

const connectRedis = async () => {
    try {
        await redisClient.connect();
        console.log("Connected to Redis");
    } catch (error) {
        console.error("Redis connection failed:", error);
        process.exit(1);
    }
};

module.exports = {
    redisClient,
    connectRedis
};