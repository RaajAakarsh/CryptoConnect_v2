const { Queue } = require("bullmq");
const { bullmqConnection } = require("../config/bullmq");

const alertQueue = new Queue(
    "alerts",
    {
        connection: bullmqConnection
    }
);

module.exports = {
    alertQueue
};