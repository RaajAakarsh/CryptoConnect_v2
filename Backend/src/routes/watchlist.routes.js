const express = require("express");

const authMiddleware = require("../middleware/auth");

const {
    addCoin,
    getWatchlist,
    removeCoin
} = require("../controllers/watchlist.controller");

const router = express.Router();

router.use(authMiddleware);

router.post("/", addCoin);

router.get("/", getWatchlist);

router.delete("/:coinGeckoId", removeCoin);

module.exports = router;