const Alert = require("../models/Alert");

const evaluateTicker = async (ticker) => {
    const alerts = await Alert.find({
        binanceSymbol: ticker.symbol,
        triggered: false
    });

    for (const alert of alerts) {
        const triggered =
            alert.condition === "above"
                ? ticker.price >= alert.targetPrice
                : ticker.price <= alert.targetPrice;

        if (!triggered) {
            continue;
        }

        const updatedAlert =
            await Alert.findOneAndUpdate(
                {
                    _id: alert._id,
                    triggered: false
                },
                {
                    $set: {
                        triggered: true,
                        triggeredAt: new Date()
                    }
                },
                {
                    new: true
                }
            );

        if (updatedAlert) {
            return updatedAlert;
        }
    }

    return null;
};

module.exports = {
    evaluateTicker
};