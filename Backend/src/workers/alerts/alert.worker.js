const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const { redisClient } = require("../../config/redis");
const { MARKET_CHANNEL } = require("../../services/marketPubSub.service");
const { evaluateTicker } = require("../../services/alert.service");
const { alertQueue } = require("../../queues/alert.queue");
const connectDB = require("../../db/mongoose");
const {
    alertEvaluationsTotal,
    alertTriggersTotal,
    alertEvaluationErrorsTotal,
    alertRegistry
} = require("../../metrics/metrics");

const { METRICS_PORT } = require("../../config/env");
const { startMetricsServer } = require("../../metrics/metricsServer");

startMetricsServer(
    METRICS_PORT,
    alertRegistry
);

const start = async () => {
    await connectDB();

    const subscriber =
        redisClient.duplicate();

    subscriber.on("error", (error) => {
        console.error(
            "Alert Redis subscriber error:",
            error
        );
    });

    await subscriber.connect();

    await subscriber.subscribe(
        MARKET_CHANNEL,

        async (message) => {
            try {
                const ticker = JSON.parse(message);

                alertEvaluationsTotal.inc();

                const alert = await evaluateTicker(ticker);

                if (!alert) {
                    return;
                }

                alertTriggersTotal.inc();

                await alertQueue.add(
                    "alert-triggered",
                    {
                        alertId: alert._id.toString(),
                        userId: alert.user.toString(),
                        symbol: alert.symbol,
                        price: ticker.price,
                        targetPrice: alert.targetPrice,
                        condition: alert.condition
                    }
                );

                console.log(
                    `Alert triggered: ${alert.symbol} ${alert.condition} ${alert.targetPrice}`
                );
            } catch (error) {
                alertEvaluationErrorsTotal.inc();

                console.error(
                    "Alert evaluation failed:",
                    error
                );
            }
        }
    );

    console.log(
        "Alert evaluator subscribed to market"
    );
};

start().catch((error) => {
    console.error(
        "Alert worker failed:",
        error
    );

    process.exit(1);
});