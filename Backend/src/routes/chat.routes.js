const express = require("express");
const authMiddleware = require("../middleware/auth");
const { chatWithBot } = require("../controllers/chat.controller");

const router = express.Router();

router.use(authMiddleware);

router.post("/", chatWithBot);

module.exports = router;