const { Worker } = require("bullmq");
const {bullmqConnection} = require("../../config/bullmq")

const worker = new Worker(
    "alerts",
    async (job) => {
        console.log(
            "Processing alert:",
            job.data
        );

        // Notification delivery will be added here.
        // For now, the alert has already been
        // persisted as triggered in MongoDB.
    },
    {
        connection : bullmqConnection
    }
);

worker.on("completed", (job) => {
    console.log(
        `Alert job completed: ${job.id}`
    );
});

worker.on("failed", (job, error) => {
    console.error(
        `Alert job failed: ${job?.id}`,
        error
    );
});

console.log(
    "Alert processor started"
);