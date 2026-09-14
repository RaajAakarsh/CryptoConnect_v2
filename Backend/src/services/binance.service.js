const { BINANCE_EXCHANGE_INFO_URL } = require("../config/env");

const fetchExchangeInfo = async () => {
    const response = await fetch(
        BINANCE_EXCHANGE_INFO_URL
    );

    if (!response.ok) {
        throw new Error(
            `Binance exchange info failed: ${response.status}`
        );
    }

    return await response.json();
};



module.exports = {
    fetchExchangeInfo
};