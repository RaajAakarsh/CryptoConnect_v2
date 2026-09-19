const client = require("prom-client");

// Registries
const backendRegistry = new client.Registry();
const marketRegistry = new client.Registry();
const binanceRegistry = new client.Registry();
const alertRegistry = new client.Registry();
const alertProcessorRegistry = new client.Registry();

// Default Node.js metrics
client.collectDefaultMetrics({
    register: backendRegistry
});

client.collectDefaultMetrics({
    register: marketRegistry
});

client.collectDefaultMetrics({
    register: binanceRegistry
});

client.collectDefaultMetrics({
    register: alertRegistry
});

client.collectDefaultMetrics({
    register: alertProcessorRegistry
});

// --------------------------------------------------
// Backend metrics
// --------------------------------------------------

const httpRequestsTotal = new client.Counter({
    name: "http_requests_total",
    help: "Total number of HTTP requests",
    labelNames: ["method", "route", "status_code"]
});

const httpRequestDuration = new client.Histogram({
    name: "http_request_duration_seconds",
    help: "HTTP request duration in seconds",
    labelNames: ["method", "route", "status_code"],
    buckets: [0.05, 0.1, 0.25, 0.5, 1, 2, 5]
});

const websocketConnections = new client.Gauge({
    name: "websocket_connections",
    help: "Current number of active WebSocket connections"
});

backendRegistry.registerMetric(httpRequestsTotal);
backendRegistry.registerMetric(httpRequestDuration);
backendRegistry.registerMetric(websocketConnections);

// --------------------------------------------------
// Market Worker metrics
// --------------------------------------------------

const marketRefreshTotal = new client.Counter({
    name: "market_refresh_total",
    help: "Total number of market data refresh attempts",
    labelNames: ["status"]
});

const marketRefreshDuration = new client.Histogram({
    name: "market_refresh_duration_seconds",
    help: "Duration of market data refreshes in seconds",
    buckets: [0.5, 1, 2, 5, 10, 30]
});

const marketRefreshCoins = new client.Gauge({
    name: "market_refresh_coins",
    help: "Number of coins stored during the last successful market refresh"
});

marketRegistry.registerMetric(marketRefreshTotal);
marketRegistry.registerMetric(marketRefreshDuration);
marketRegistry.registerMetric(marketRefreshCoins);

// --------------------------------------------------
// Binance Worker metrics
// --------------------------------------------------

const binanceConnectionStatus = new client.Gauge({
    name: "binance_connection_status",
    help: "Current Binance WebSocket connection status"
});

const binanceReconnectsTotal = new client.Counter({
    name: "binance_reconnects_total",
    help: "Total number of Binance WebSocket reconnect attempts"
});

const binanceTickersTotal = new client.Counter({
    name: "binance_tickers_total",
    help: "Total number of Binance ticker messages received"
});

binanceRegistry.registerMetric(binanceConnectionStatus);
binanceRegistry.registerMetric(binanceReconnectsTotal);
binanceRegistry.registerMetric(binanceTickersTotal);

// --------------------------------------------------
// Alert Worker metrics
// --------------------------------------------------

const alertEvaluationsTotal = new client.Counter({
    name: "alert_evaluations_total",
    help: "Total number of alert evaluations"
});

const alertTriggersTotal = new client.Counter({
    name: "alert_triggers_total",
    help: "Total number of triggered alerts"
});

const alertEvaluationErrorsTotal = new client.Counter({
    name: "alert_evaluation_errors_total",
    help: "Total number of alert evaluation errors"
});

alertRegistry.registerMetric(alertEvaluationsTotal);
alertRegistry.registerMetric(alertTriggersTotal);
alertRegistry.registerMetric(alertEvaluationErrorsTotal);

// --------------------------------------------------
// Alert Processor metrics
// --------------------------------------------------

const alertJobsProcessedTotal = new client.Counter({
    name: "alert_jobs_processed_total",
    help: "Total number of alert jobs successfully processed"
});

const alertJobsFailedTotal = new client.Counter({
    name: "alert_jobs_failed_total",
    help: "Total number of alert jobs that failed"
});

const alertJobDuration = new client.Histogram({
    name: "alert_job_duration_seconds",
    help: "Duration of alert job processing in seconds",
    buckets: [0.01, 0.05, 0.1, 0.25, 0.5, 1, 2, 5]
});

alertProcessorRegistry.registerMetric(alertJobsProcessedTotal);
alertProcessorRegistry.registerMetric(alertJobsFailedTotal);
alertProcessorRegistry.registerMetric(alertJobDuration);

module.exports = {
    // Registries
    backendRegistry,
    marketRegistry,
    binanceRegistry,
    alertRegistry,
    alertProcessorRegistry,

    // Backend
    httpRequestsTotal,
    httpRequestDuration,
    websocketConnections,

    // Market
    marketRefreshTotal,
    marketRefreshDuration,
    marketRefreshCoins,

    // Binance
    binanceConnectionStatus,
    binanceReconnectsTotal,
    binanceTickersTotal,

    // Alert
    alertEvaluationsTotal,
    alertTriggersTotal,
    alertEvaluationErrorsTotal,

    // Alert Processor
    alertJobsProcessedTotal,
    alertJobsFailedTotal,
    alertJobDuration
};