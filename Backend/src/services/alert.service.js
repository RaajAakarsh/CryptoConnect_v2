const Alert = require("../models/Alert");
const {
    getMatchingAlertIds,
    removeAlertIdFromIndex
} = require("./alertIndex.service");

const processCandidate = async (ticker, alertId, condition) => {
    const priceFilter =
        condition === "above"
            ? { $lte: ticker.price }
            : { $gte: ticker.price };

    const updatedAlert = await Alert.findOneAndUpdate(
        {
            _id: alertId,
            binanceSymbol: ticker.symbol,
            condition,
            status: "active",
            targetPrice: priceFilter
        },
        {
            $set: {
                status: "triggered",
                triggered: true,
                triggeredAt: new Date(),
                triggeredPrice: ticker.price
            }
        },
        {
            new: true
        }
    );

    try {
        await removeAlertIdFromIndex(ticker.symbol, condition, alertId);
    } catch (error) {
        console.error(
            `Failed to remove alert ${alertId} from Redis ZSET:`,
            error.message
        );
    }

    return updatedAlert;
};

const evaluateTicker = async (ticker) => {
    if (
        !ticker ||
        !ticker.symbol ||
        typeof ticker.price !== "number" ||
        !Number.isFinite(ticker.price)
    ) {
        return [];
    }

    const { aboveIds, belowIds } = await getMatchingAlertIds(
        ticker.symbol,
        ticker.price
    );

    if (aboveIds.length === 0 && belowIds.length === 0) {
        return [];
    }

    const candidates = [
        ...aboveIds.map((id) => ({ id, condition: "above" })),
        ...belowIds.map((id) => ({ id, condition: "below" }))
    ];

    const triggeredAlerts = [];

    for (const { id, condition } of candidates) {
        const updatedAlert = await processCandidate(ticker, id, condition);

        if (updatedAlert) {
            triggeredAlerts.push(updatedAlert);
        }
    }

    return triggeredAlerts;
};

module.exports = {
    evaluateTicker
};