const { fetchExchangeInfo } = require("./binance.service");

const buildBinanceMapping = async (coins) => {
    const exchangeInfo = await fetchExchangeInfo();

    const symbols = exchangeInfo.symbols
        .filter((symbol) => {
            return (
                symbol.status === "TRADING" &&
                symbol.quoteAsset === "USDT" &&
                symbol.isSpotTradingAllowed
            );
        });

    const mapping = [];

    for (const coin of coins) {
        const coinSymbol =
            coin.symbol.toUpperCase();

        const binanceSymbol = symbols.find(
            (symbol) =>
                symbol.baseAsset === coinSymbol
        );

        if (!binanceSymbol) {
            continue;
        }

        mapping.push({
            coinGeckoId: coin.id,
            coinGeckoSymbol: coin.symbol,
            coinGeckoName: coin.name,
            binanceSymbol: binanceSymbol.symbol
        });
    }

    return mapping;
};

module.exports = {
    buildBinanceMapping
};