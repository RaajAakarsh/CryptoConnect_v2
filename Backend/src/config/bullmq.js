const { REDIS_CONNECTION_URL } = require("./env");

const redisUrl = new URL(REDIS_CONNECTION_URL);

const bullmqConnection = {
    host: redisUrl.hostname,
    port: Number(redisUrl.port),
    ...(redisUrl.password
        ? {
              password: redisUrl.password
          }
        : {})
};

module.exports = {
    bullmqConnection
};