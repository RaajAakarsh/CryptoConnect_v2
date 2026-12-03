const express = require("express");
const authMiddleware = require("../middleware/auth");
const {
    createAlert,
    getAlerts,
    updateAlert,
    pauseAlert,
    resumeAlert,
    deleteAlert
} = require("../controllers/alert.controller");

const router = express.Router();

router.use(authMiddleware);

router.post("/", createAlert);
router.get("/", getAlerts);
router.patch("/:id", updateAlert);
router.patch("/:id/pause", pauseAlert);
router.patch("/:id/resume", resumeAlert);
router.delete("/:id", deleteAlert);

module.exports = router;