const express = require("express");
const authMiddleware = require("../middleware/auth");
const {
    createAlert,
    getAlerts,
    deleteAlert
} = require("../controllers/alert.controller");

const router = express.Router();

router.use(authMiddleware);

router.post("/", createAlert);

router.get("/", getAlerts);

router.delete("/:id", deleteAlert);

module.exports = router;