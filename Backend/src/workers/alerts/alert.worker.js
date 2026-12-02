const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const { redisClient, connectRedis } = require("../../config/redis");
const { MARKET_CHANNEL } = require("../../services/marketPubSub.service");
const { getAllBinanceTickers } = require("../../services/marketCache.service");
const { evaluateTicker } = require("../../services/alert.service");
const { rebuildIndex } = require("../../services/alertIndex.service");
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

let isIndexReady = false;

const enqueueTriggeredAlerts = async (triggeredAlerts, currentPrice) => {
    for (const alert of triggeredAlerts) {
        alertTriggersTotal.inc();

        await alertQueue.add(
            "alert-triggered",
            {
                alertId: alert._id.toString(),
                userId: alert.user.toString(),
                symbol: alert.symbol,
                price: currentPrice,
                targetPrice: alert.targetPrice,
                condition: alert.condition
            }
        );

        console.log(
            `Alert triggered: ${alert.symbol} ${alert.condition} ${alert.targetPrice} (price: ${currentPrice})`
        );
    }
};

const evaluateLatestCachedPrices = async () => {
    const tickers = await getAllBinanceTickers();

    for (const ticker of tickers) {
        alertEvaluationsTotal.inc();
        const triggeredAlerts = await evaluateTicker(ticker);
        await enqueueTriggeredAlerts(triggeredAlerts, ticker.price);
    }

    console.log(
        `Recovered evaluation across ${tickers.length} cached tickers`
    );
};

const start = async () => {
    await connectDB();
    await connectRedis();

    await rebuildIndex();
    isIndexReady = true;

    await evaluateLatestCachedPrices();

    const subscriber = redisClient.duplicate();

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
            if (!isIndexReady) {
                return;
            }

            try {
                const ticker = JSON.parse(message);

                alertEvaluationsTotal.inc();

                const triggeredAlerts = await evaluateTicker(ticker);

                if (triggeredAlerts.length === 0) {
                    return;
                }

                await enqueueTriggeredAlerts(triggeredAlerts, ticker.price);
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