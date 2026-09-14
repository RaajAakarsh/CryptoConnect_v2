const { getMarketData } = require("./marketCache.service");

const { buildBinanceMapping } = require("./marketMapping.service");

const buildBinanceStreams = async () => {
    const coins = await getMarketData();

    if (!coins) {
        throw new Error(
            "No CoinGecko market data available"
        );
    }

    const mapping =
        await buildBinanceMapping(coins);

    const streams = mapping.map(
        (coin) =>
            `${coin.binanceSymbol.toLowerCase()}@ticker`
    );

    console.log(
        `CoinGecko coins: ${coins.length}`
    );

    console.log(
        `Binance streams available: ${streams.length}`
    );

    return {
        mapping,
        streams
    };
};

const normalizeTicker = (ticker) => {
    return {
        symbol: ticker.s,
        price: Number(ticker.c),
        priceChange: Number(ticker.p),
        priceChangePercent: Number(ticker.P),
        high24h: Number(ticker.h),
        low24h: Number(ticker.l),
        volume24h: Number(ticker.v),
        quoteVolume24h: Number(ticker.q),
        eventTime: ticker.E
    };
};

module.exports = {
    buildBinanceStreams,
    normalizeTicker
};