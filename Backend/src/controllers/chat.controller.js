const { generateChatReply } = require("../services/chat.service");

const chatWithBot = async (req, res, next) => {
    try {
        const { prompt, chatHistory } = req.body;

        if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
            return res.status(400).json({
                message: "Prompt is required"
            });
        }

        const trimmedPrompt = prompt.trim();

        if (trimmedPrompt.length > 1000) {
            return res.status(400).json({
                message: "Message is too long (max 1000 characters)"
            });
        }

        const response = await generateChatReply({
            prompt: trimmedPrompt,
            chatHistory,
            userId: req.user.userId
        });

        return res.status(200).json({ response });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    chatWithBot
};