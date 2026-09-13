const express = require("express");

const {
    getCoins
} = require("../controllers/coin.controller");

const router = express.Router();

router.get("/", getCoins);

module.exports = router;