const Alert = require("../models/Alert");
const { getBinanceMapping } = require("../services/marketCache.service");

const createAlert = async (req, res, next) => {
    try {
        const {
            coinGeckoId,
            condition,
            targetPrice
        } = req.body;

        if (
            !coinGeckoId ||
            !condition ||
            targetPrice === undefined
        ) {
            return res.status(400).json({
                message: "coinGeckoId, condition and targetPrice are required"
            });
        }

        if (!["above", "below"].includes(condition)) {
            return res.status(400).json({
                message: "Condition must be above or below"
            });
        }

        if (
            typeof targetPrice !== "number" ||
            targetPrice <= 0
        ) {
            return res.status(400).json({
                message: "targetPrice must be a positive number"
            });
        }

        const mapping = await getBinanceMapping();

        if (!mapping) {
            return res.status(503).json({
                message:
                    "Market mapping is temporarily unavailable"
            });
        }

        const coin = mapping.find(
            (item) =>
                item.coinGeckoId === coinGeckoId
        );

        if (!coin) {
            return res.status(400).json({
                message:
                    "Coin does not have a supported Binance market"
            });
        }

        const alert = await Alert.create({
            user: req.user.userId,
            coinGeckoId: coin.coinGeckoId,
            symbol: coin.coinGeckoSymbol,
            binanceSymbol: coin.binanceSymbol,
            condition,
            targetPrice
        });

        res.status(201).json(alert);

    } catch (error) {
        next(error);
    }
};

const getAlerts = async (req, res, next) => {
    try {
        const alerts = await Alert.find({
            user: req.user.userId
        }).sort({
            createdAt: -1
        });
        
        res.status(200).json(alerts);

    } catch (error) {
        next(error);
    }
};

const deleteAlert = async (req, res, next) => {
    try {
        const alert = await Alert.findOneAndDelete({
            _id: req.params.id,
            user: req.user.userId
        });

        if (!alert) {
            return res.status(404).json({
                message: "Alert not found"
            });
        }

        res.status(200).json({
            message: "Alert deleted successfully"
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    createAlert,
    getAlerts,
    deleteAlert
};