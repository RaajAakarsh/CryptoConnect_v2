const express = require('express');
const authRoutes = require('./auth.route');
const userRoutes = require("./user.routes");

const router = express.Router();

router.get('/',(req,res)=>{
    res.json({
        message : "CryptoConnect API is running"
    })
});

router.use("/auth", authRoutes);
router.use("/user", userRoutes);

console.log("ROUTES INDEX LOADED");
module.exports = router;