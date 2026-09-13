const { redisClient } = require("../config/redis");

const setValue = async (key, value) => {
    await redisClient.set(key, value);
};

const getValue = async (key) => {
    return await redisClient.get(key);
};

const deleteValue = async (key) => {
    await redisClient.del(key);
};

module.exports = {
    setValue,
    getValue,
    deleteValue
};