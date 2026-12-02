const WebSocket = require("ws");
const { connectRedis } = require("../config/redis");
const { buildBinanceStreams } = require("../services/binanceStream.service");
const { setBinanceTicker } = require("../services/marketCache.service");
const { normalizeTicker } = require("../services/binanceStream.service");
const { publishTicker } = require("../services/marketPubSub.service");
const { BINANCE_WS_URL, METRICS_PORT } = require("../config/env");
const { setBinanceMapping } = require("../services/marketCache.service");

const {
    binanceConnectionStatus,
    binanceReconnectsTotal,
    binanceTickersTotal,
    binanceRegistry
} = require("../metrics/metrics");

const { startMetricsServer } = require("../metrics/metricsServer");

startMetricsServer(
    METRICS_PORT,
    binanceRegistry
);

let ws;
let reconnectTimer;
let reconnectAttempt = 0;
let connectionRenewalTimer;

const connect = () => {
    console.log("Connecting to Binance...");

    ws = new WebSocket(BINANCE_WS_URL);

    ws.on("open", async () => {
        console.log("Connected to Binance");

        binanceConnectionStatus.set(1);

        try {
            await subscribe();
        } catch (error) {
            console.error(
                "Binance subscription failed:",
                error.message
            );

            ws.close();
        }
    });

    ws.on("message", async (data) => {
        try {
            const message = JSON.parse(data.toString());

            if (message.result === null && message.id) {
                console.log("Binance subscription confirmed!");
                reconnectAttempt = 0;         
                scheduleConnectionRenewal();
                return;
            }

            if (message.error) {
                console.error("Binance subscription error:", message.error);
                ws.close();
                return;
            }

            const tickerData = message.data || message;
            if (!tickerData.s) {
                return;
            }

            binanceTickersTotal.inc();

            const ticker = normalizeTicker(tickerData);
            await setBinanceTicker(ticker);
            await publishTicker(ticker);

        } catch (error) {
            console.error(
                "Failed to process Binance ticker:",
                error.message
            );
        }
    });

    ws.on("ping", (data) => {
        console.log("Binance ping received");

        ws.pong(data);
    });

    ws.on("close", (code, reason) => {
        console.log(
            `Binance connection closed: ${code} ${reason.toString()}`
        );

        binanceConnectionStatus.set(0);
        binanceReconnectsTotal.inc();

        clearTimeout(connectionRenewalTimer);

        scheduleReconnect();
    });

    ws.on("error", (error) => {
        console.error(
            "Binance WebSocket error:",
            error.message
        );
    });
};

const subscribe = async () => {
    const {
        mapping,
        streams
    } = await buildBinanceStreams();

    await setBinanceMapping(mapping);

    ws.send(
        JSON.stringify({
            method: "SUBSCRIBE",
            params: streams,
            id: Date.now()
        })
    );

    console.log(
        `Subscribed to Binance streams`
    );
};

const scheduleConnectionRenewal = () => {
    clearTimeout(connectionRenewalTimer);

    connectionRenewalTimer = setTimeout(() => {
        console.log(
            "Renewing Binance connection before 24h limit..."
        );

        ws.close();
    }, 23 * 60 * 60 * 1000 + 55 * 60 * 1000);
};

const scheduleReconnect = () => {
    if (reconnectTimer) {
        return;
    }

    const delay = Math.min(
        1000 * 2 ** reconnectAttempt,
        30000
    );

    reconnectAttempt++;

    console.log(
        `Reconnecting to Binance in ${delay / 1000}s...`
    );

    reconnectTimer = setTimeout(() => {
        reconnectTimer = null;
        connect();
    }, delay);
};

const startWorker = async () => {
    await connectRedis();

    connect();

    console.log("Binance worker started");
};

startWorker().catch((error) => {
    console.error(
        "Binance worker failed to start:",
        error
    );

    process.exit(1);
});