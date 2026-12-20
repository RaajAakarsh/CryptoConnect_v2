const express = require('express');
const authRoutes = require('./auth.route');
const tempRoutes = require("./temp.routes");
const coinRoutes = require("./coin.routes");
const alertRoutes = require("./alert.routes");
const watchlistRoutes = require("./watchlist.routes");
const chatRoutes = require("./chat.routes");

const router = express.Router();

router.get('/', (req, res) => {
    res.json({
        message: "CryptoConnect API is running"
    })
});

router.use("/auth", authRoutes);
router.use("/coins", coinRoutes);
router.use("/temp", tempRoutes);
router.use("/alerts", alertRoutes);
router.use("/watchlist", watchlistRoutes);
router.use("/chat", chatRoutes);

console.log("ROUTES INDEX LOADED");
module.exports = router;