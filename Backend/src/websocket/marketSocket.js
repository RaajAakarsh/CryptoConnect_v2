const { WebSocketServer } = require("ws");
const { redisClient } = require("../config/redis");
const { MARKET_CHANNEL } = require("../services/marketPubSub.service");
const {
    backendRegistry,
    websocketConnections
} = require("../metrics/metrics");
const { startMetricsServer } = require("../metrics/metricsServer");
const { METRICS_PORT } = require("../config/env");

startMetricsServer(
    METRICS_PORT,
    backendRegistry
);

const setupMarketSocket = (server) => {
    const wss = new WebSocketServer({
        server,
        path: "/ws/market"
    });

    const subscriber = redisClient.duplicate();

    subscriber.on("error", (error) => {
        console.error(
            "Redis subscriber error:",
            error
        );
    });

    const clients = new Set();

    wss.on("connection", (socket) => {
        websocketConnections.inc();

        console.log(
            "Frontend WebSocket connected"
        );

        clients.add(socket);

        socket.on("close", () => {
            websocketConnections.dec();

            clients.delete(socket);

            console.log(
                "Frontend WebSocket disconnected"
            );
        });
    });

    const startSubscriber = async () => {
        await subscriber.connect();

        await subscriber.subscribe(
            MARKET_CHANNEL,
            (message) => {
                for (const client of clients) {
                    if (
                        client.readyState === 1
                    ) {
                        client.send(message);
                    }
                }
            }
        );

        console.log(
            "Subscribed to market ticker channel"
        );
    };

    startSubscriber().catch((error) => {
        console.error(
            "Market subscriber failed:",
            error
        );
    });

    return wss;
};

module.exports = {
    setupMarketSocket
};