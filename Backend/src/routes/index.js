const express = require('express');
const authRoutes = require('./auth.route');
const tempRoutes = require("./temp.routes");
const coinRoutes = require("./coin.routes");

const router = express.Router();

router.get('/',(req,res)=>{
    res.json({
        message : "CryptoConnect API is running"
    })
});

router.use("/auth", authRoutes);
router.use("/coins", coinRoutes);
router.use("/temp", tempRoutes);

console.log("ROUTES INDEX LOADED");
module.exports = router;