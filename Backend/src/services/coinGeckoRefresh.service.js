const { fetchMarketData } = require("./coinGecko.service");
const { setMarketData } = require("./marketCache.service");

const {
    marketRefreshTotal,
    marketRefreshDuration,
    marketRefreshCoins
} = require("../metrics/metrics");

const refreshMarketData = async () => {
    const start = process.hrtime();

    try {
        console.log("Refreshing CoinGecko market data...");

        const data = await fetchMarketData();

        await setMarketData(data);

        const duration = process.hrtime(start);
        const durationInSeconds =
            duration[0] + duration[1] / 1e9;

        marketRefreshTotal.inc({
            status: "success"
        });

        marketRefreshDuration.observe(
            durationInSeconds
        );

        marketRefreshCoins.set(data.length);

        console.log(
            `Stored ${data.length} coins in Redis`
        );

    } catch (error) {
        const duration = process.hrtime(start);
        const durationInSeconds =
            duration[0] + duration[1] / 1e9;

        marketRefreshTotal.inc({
            status: "failure"
        });

        marketRefreshDuration.observe(
            durationInSeconds
        );

        console.error(
            "Failed to refresh CoinGecko data:",
            error
        );

        throw error;
    }
};

module.exports = {
    refreshMarketData
};