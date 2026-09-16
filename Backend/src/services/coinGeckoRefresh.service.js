const { fetchMarketData } = require("./coinGecko.service");
const { setMarketData } = require("./marketCache.service");

const refreshMarketData = async () => {
    try {
        console.log("Refreshing CoinGecko market data...");

        const data = await fetchMarketData();

        await setMarketData(data);

        console.log(
            `Stored ${data.length} coins in Redis`
        );

    } catch (error) {
        console.error("Failed to refresh CoinGecko data:", error);
        throw error;
    }
};

module.exports = {
    refreshMarketData
};
