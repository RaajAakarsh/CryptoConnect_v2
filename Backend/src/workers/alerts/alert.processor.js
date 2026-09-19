const { Worker } = require("bullmq");
const { bullmqConnection } = require("../../config/bullmq")
const {
    alertJobsProcessedTotal,
    alertJobsFailedTotal,
    alertJobDuration
} = require("../../metrics/metrics");

const { startMetricsServer } = require("../../metrics/metricsServer");
const { METRICS_PORT } = require("../../config/env");
const { alertProcessorRegistry } = require("../../metrics/metrics");

startMetricsServer(
    METRICS_PORT,
    alertProcessorRegistry
);

const worker = new Worker(
    "alerts",
    async (job) => {
        const start = process.hrtime();

        try {
            console.log(
                "Processing alert:",
                job.data
            );

            // Notification delivery will be added here.
            // For now, the alert has already been
            // persisted as triggered in MongoDB.

            alertJobsProcessedTotal.inc();
        } catch (error) {
            alertJobsFailedTotal.inc();
            throw error;
        } finally {
            const duration = process.hrtime(start);

            const durationInSeconds =
                duration[0] + duration[1] / 1e9;

            alertJobDuration.observe(durationInSeconds);
        }
    },
    {
        connection: bullmqConnection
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