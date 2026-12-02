const { redisClient } = require("../config/redis");
const Alert = require("../models/Alert");

const ALERT_KEY_PREFIX = "alerts:";
const PIPELINE_BATCH_SIZE = 500;

let isReconciling = false;

// alerts:BTCUSDT:above
const getIndexKey = (binanceSymbol, condition) => {
    return `${ALERT_KEY_PREFIX}${binanceSymbol}:${condition}`;
};


const syncWithRetry = async (operation, maxRetries = 3, baseDelayMs = 200) => {
    let lastError;

    for (let attempt = 0; attempt < maxRetries; attempt++) {
        try {
            return await operation();
        } catch (error) {
            lastError = error;

            if (attempt < maxRetries - 1) {
                const delay = baseDelayMs * 2 ** attempt;
                await new Promise((resolve) => setTimeout(resolve, delay));
            }
        }
    }

    throw lastError;
};


const addAlertToIndex = async (alert) => {
    if (!alert || !alert._id || !alert.binanceSymbol || !alert.condition) {
        return;
    }

    const key = getIndexKey(alert.binanceSymbol, alert.condition);

    await redisClient.zAdd(key, {
        score: Number(alert.targetPrice),
        value: alert._id.toString()
    });
};


const removeAlertIdFromIndex = async (binanceSymbol, condition, alertId) => {
    if (!binanceSymbol || !condition || !alertId) {
        return;
    }

    const key = getIndexKey(binanceSymbol, condition);
    await redisClient.zRem(key, alertId.toString());
};


const removeAlertFromIndex = async (alert) => {
    if (!alert || !alert._id) {
        return;
    }

    await removeAlertIdFromIndex(
        alert.binanceSymbol,
        alert.condition,
        alert._id
    );
};


const updateAlertInIndex = async (oldAlert, newAlert) => {
    const keyChanged =
        oldAlert.binanceSymbol !== newAlert.binanceSymbol ||
        oldAlert.condition !== newAlert.condition;

    if (keyChanged) {
        await removeAlertFromIndex(oldAlert);
    }

    if (newAlert.status === "active") {
        await addAlertToIndex(newAlert);
    } else if (!keyChanged) {
        await removeAlertFromIndex(newAlert);
    }
};


const getMatchingAlertIds = async (binanceSymbol, price) => {
    const aboveKey = getIndexKey(binanceSymbol, "above");
    const belowKey = getIndexKey(binanceSymbol, "below");

    const [aboveIds, belowIds] = await Promise.all([
        redisClient.zRangeByScore(aboveKey, "-inf", price),
        redisClient.zRangeByScore(belowKey, price, "+inf")
    ]);

    return { aboveIds, belowIds };
};


const scanAlertIndexKeys = async () => {
    const keys = [];

    for await (const batch of redisClient.scanIterator({
        MATCH: `${ALERT_KEY_PREFIX}*`,
        COUNT: 100
    })) {
        if (batch.length > 0) {
            keys.push(...batch);
        }
    }

    return keys;
};


const rebuildIndex = async () => {
    const existingKeys = await scanAlertIndexKeys();

    if (existingKeys.length > 0) {
        await redisClient.del(existingKeys);
    }

    const cursor = Alert.find({ status: "active" })
        .select("_id binanceSymbol condition targetPrice")
        .lean()
        .cursor();

    let pipeline = redisClient.multi();
    let batchCount = 0;
    let totalIndexed = 0;

    for await (const alert of cursor) {
        const key = getIndexKey(alert.binanceSymbol, alert.condition);

        pipeline.zAdd(key, {
            score: Number(alert.targetPrice),
            value: alert._id.toString()
        });

        batchCount++;
        totalIndexed++;

        if (batchCount >= PIPELINE_BATCH_SIZE) {
            await pipeline.exec();
            pipeline = redisClient.multi();
            batchCount = 0;
        }
    }

    if (batchCount > 0) {
        await pipeline.exec();
    }

    console.log(`Alert ZSET index rebuilt: ${totalIndexed} active alerts indexed`);
    return totalIndexed;
};


module.exports = {
    ALERT_KEY_PREFIX,
    getIndexKey,
    syncWithRetry,
    addAlertToIndex,
    removeAlertIdFromIndex,
    removeAlertFromIndex,
    updateAlertInIndex,
    getMatchingAlertIds,
    rebuildIndex,
    reconcileIndex
};