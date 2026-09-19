const http = require("http");

const startMetricsServer = (port, registry) => {
    const server = http.createServer(async (req, res) => {
        if (req.url !== "/metrics") {
            res.writeHead(404);
            return res.end("Not found");
        }

        try {
            res.setHeader(
                "Content-Type",
                registry.contentType
            );

            res.end(await registry.metrics());
        } catch (error) {
            console.error(
                "Failed to generate metrics:",
                error
            );

            res.writeHead(500);
            res.end("Failed to generate metrics");
        }
    });

    server.listen(port, () => {
        console.log(
            `Metrics server listening on port ${port}`
        );
    });
};

module.exports = {
    startMetricsServer
};