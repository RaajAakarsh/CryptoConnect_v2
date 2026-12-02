const mongoose = require("mongoose");
const Alert = require("../models/Alert");
const { getBinanceMapping } = require("../services/marketCache.service");
const {
    syncWithRetry,
    addAlertToIndex,
    removeAlertFromIndex,
    updateAlertInIndex
} = require("../services/alertIndex.service");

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
            !Number.isFinite(targetPrice) ||
            targetPrice <= 0
        ) {
            return res.status(400).json({
                message: "targetPrice must be a positive number"
            });
        }

        const mapping = await getBinanceMapping();

        if (!mapping) {
            return res.status(503).json({
                message: "Market mapping is temporarily unavailable"
            });
        }

        const coin = mapping.find(
            (item) => item.coinGeckoId === coinGeckoId
        );

        if (!coin) {
            return res.status(400).json({
                message: "Coin does not have a supported Binance market"
            });
        }

        const alert = await Alert.create({
            user: req.user.userId,
            coinGeckoId: coin.coinGeckoId,
            symbol: coin.coinGeckoSymbol,
            binanceSymbol: coin.binanceSymbol,
            condition,
            targetPrice,
            status: "active",
            triggered: false
        });

        try {
            await syncWithRetry(() => addAlertToIndex(alert));
        } catch (syncError) {
            console.error(
                `Failed to index alert ${alert._id} in Redis:`,
                syncError.message
            );
        }

        return res.status(201).json(alert);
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

        return res.status(200).json(alerts);
    } catch (error) {
        next(error);
    }
};

const updateAlert = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid alert ID"
            });
        }

        const { condition, targetPrice } = req.body;

        if (condition === undefined && targetPrice === undefined) {
            return res.status(400).json({
                message: "Provide condition or targetPrice to update"
            });
        }

        if (
            condition !== undefined &&
            !["above", "below"].includes(condition)
        ) {
            return res.status(400).json({
                message: "Condition must be above or below"
            });
        }

        if (
            targetPrice !== undefined &&
            (typeof targetPrice !== "number" ||
                !Number.isFinite(targetPrice) ||
                targetPrice <= 0)
        ) {
            return res.status(400).json({
                message: "targetPrice must be a positive number"
            });
        }

        const alert = await Alert.findOne({
            _id: req.params.id,
            user: req.user.userId
        });

        if (!alert) {
            return res.status(404).json({
                message: "Alert not found"
            });
        }

        if (alert.status === "triggered") {
            return res.status(400).json({
                message: "Triggered alerts cannot be edited"
            });
        }

        const oldAlert = {
            _id: alert._id,
            binanceSymbol: alert.binanceSymbol,
            condition: alert.condition,
            targetPrice: alert.targetPrice,
            status: alert.status
        };

        if (condition !== undefined) {
            alert.condition = condition;
        }

        if (targetPrice !== undefined) {
            alert.targetPrice = targetPrice;
        }

        await alert.save();

        try {
            await syncWithRetry(() => updateAlertInIndex(oldAlert, alert));
        } catch (syncError) {
            console.error(
                `Failed to update alert ${alert._id} in Redis:`,
                syncError.message
            );
        }

        return res.status(200).json(alert);
    } catch (error) {
        next(error);
    }
};

const pauseAlert = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid alert ID"
            });
        }

        const alert = await Alert.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user.userId,
                status: "active"
            },
            {
                $set: { status: "paused" }
            },
            {
                new: true
            }
        );

        if (!alert) {
            const existing = await Alert.findOne({
                _id: req.params.id,
                user: req.user.userId
            });

            if (!existing) {
                return res.status(404).json({
                    message: "Alert not found"
                });
            }

            return res.status(400).json({
                message: "Only active alerts can be paused"
            });
        }

        try {
            await syncWithRetry(() => removeAlertFromIndex(alert));
        } catch (syncError) {
            console.error(
                `Failed to remove paused alert ${alert._id} from Redis:`,
                syncError.message
            );
        }

        return res.status(200).json(alert);
    } catch (error) {
        next(error);
    }
};

const resumeAlert = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid alert ID"
            });
        }

        const alert = await Alert.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user.userId,
                status: "paused"
            },
            {
                $set: { status: "active" }
            },
            {
                new: true
            }
        );

        if (!alert) {
            const existing = await Alert.findOne({
                _id: req.params.id,
                user: req.user.userId
            });

            if (!existing) {
                return res.status(404).json({
                    message: "Alert not found"
                });
            }

            return res.status(400).json({
                message: "Only paused alerts can be resumed"
            });
        }

        try {
            await syncWithRetry(() => addAlertToIndex(alert));
        } catch (syncError) {
            console.error(
                `Failed to re-index resumed alert ${alert._id} in Redis:`,
                syncError.message
            );
        }

        return res.status(200).json(alert);
    } catch (error) {
        next(error);
    }
};

const deleteAlert = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid alert ID"
            });
        }

        const alert = await Alert.findOneAndDelete({
            _id: req.params.id,
            user: req.user.userId
        });

        if (!alert) {
            return res.status(404).json({
                message: "Alert not found"
            });
        }

        try {
            await syncWithRetry(() => removeAlertFromIndex(alert));
        } catch (syncError) {
            console.error(
                `Failed to remove deleted alert ${alert._id} from Redis:`,
                syncError.message
            );
        }

        return res.status(200).json({
            message: "Alert deleted successfully"
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createAlert,
    getAlerts,
    updateAlert,
    pauseAlert,
    resumeAlert,
    deleteAlert
};