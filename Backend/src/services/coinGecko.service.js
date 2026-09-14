const {
    COINGECKO_URL,
    COINGECKO_API_KEY,
    MARKET_COIN_LIMIT
} = require("../config/env");

const fetchMarketData = async (currency = "usd") => {
	const apiKey = COINGECKO_API_KEY;

	if (!apiKey) {
		throw new Error("COINGECKO_API_KEY is not configured");
	}

	const params = new URLSearchParams({
		vs_currency: currency.toLowerCase(),
		per_page: MARKET_COIN_LIMIT,
		page: "1",
	});

	const response = await fetch(`${COINGECKO_URL}?${params}`, {
		headers: {
			"x-cg-demo-api-key": apiKey,
		},
	});

	if (!response.ok) {
		throw new Error(
			`CoinGecko request failed: ${response.status}`
		);
	}

	return await response.json();
};

module.exports = {
	fetchMarketData,
};