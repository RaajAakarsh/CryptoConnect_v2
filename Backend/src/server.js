require("dotenv").config();

const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const express = require('express');
const routes = require("./routes");
const errorHandler = require("./middleware/errorHandler");
const connectDB = require("./db/mongoose");
const { connectRedis } = require("./config/redis");
const { setupMarketScheduler } = require("./queues/market.queue");
const { setupMarketSocket } = require("./websocket/marketSocket");
const { PORT } = require("./config/env");
const http = require("http");
const metricsMiddleware = require("./middleware/metrics");
const { backendRegistry } = require("./metrics/metrics");

const cors = require("cors");

const app = express();

app.use(metricsMiddleware);

app.get("/metrics", async (req, res) => {
    res.set("Content-Type", backendRegistry.contentType);
    res.end(await backendRegistry.metrics());
});

app.use(express.json());
app.use(cors());
app.use("/api", routes);
app.use(errorHandler);

const server = http.createServer(app);

const startServer = async () => {
    await connectDB();
    await connectRedis();

    await setupMarketScheduler();

    setupMarketSocket(server);

    server.listen(PORT, () => {
        console.log(
            `Server running on port ${PORT}`
        );
    });
};

startServer();