    const express = require("express");

    const authMiddleware = require("../middleware/auth");

    const router = express.Router();

    // >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>

    const {
        setValue,
        getValue,
        deleteValue
    } = require("../services/redis.service");


    router.post("/redis/test", async (req, res, next) => {
        try {
            await setValue("test:key", "Hello Redis");

            res.json({
                message: "Value stored in Redis"
            });
        } catch (error) {
            next(error);
        }
    });


    router.get("/redis/test", async (req, res, next) => {
        try {
            const value = await getValue("test:key");

            res.json({
                value
            });
        } catch (error) {
            next(error);
        }
    });


    router.delete("/redis/test", async (req, res, next) => {
        try {
            await deleteValue("test:key");

            res.json({
                message: "Value deleted from Redis"
            });
        } catch (error) {
            next(error);
        }
    });

    // >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>

    router.get("/user/me", authMiddleware, (req, res) => {
        res.json({
            message: "Authenticated successfully",
            user: req.user
        });

    });

    // >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>

    module.exports = router;
