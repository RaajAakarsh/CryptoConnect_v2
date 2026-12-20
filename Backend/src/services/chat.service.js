const { GEMINI_API_KEY, GEMINI_MODEL } = require("../config/env");
const {
    getMarketData,
    getAllBinanceTickers
} = require("./marketCache.service");
const Watchlist = require("../models/WatchList");
const Alert = require("../models/Alert");

const GEMINI_BASE_URL =
    "https://generativelanguage.googleapis.com/v1beta/models";


const buildContextPrompt = async (userId) => {
    const [coins, binanceTickers, watchlist, alerts] = await Promise.all([
        getMarketData(),
        getAllBinanceTickers(),
        Watchlist.find({ user: userId }).select("symbol name coinGeckoId").lean(),
        Alert.find({ user: userId })
            .select("symbol condition targetPrice status triggeredPrice")
            .sort({ createdAt: -1 })
            .limit(15)
            .lean()
    ]);

    const tickerBySymbol = new Map(
        (binanceTickers || []).map((t) => [t.symbol, t])
    );

    const topCoinsSummary = (coins || [])
        .slice(0, 20)
        .map((coin) => {
            const live = coin.binanceSymbol
                ? tickerBySymbol.get(coin.binanceSymbol)
                : null;
            const price = live ? live.price : coin.current_price;
            const change24h = live
                ? live.priceChangePercent
                : coin.price_change_percentage_24h;

            return `${coin.name} (${coin.symbol.toUpperCase()}): $${price} (24h: ${Number(change24h || 0).toFixed(2)}%)`;
        })
        .join("\n");

    const watchlistSummary =
        watchlist.length > 0
            ? watchlist.map((w) => `${w.name} (${w.symbol.toUpperCase()})`).join(", ")
            : "Empty";

    const alertsSummary =
        alerts.length > 0
            ? alerts
                  .map(
                      (a) =>
                          `${a.symbol.toUpperCase()} ${a.condition} $${a.targetPrice} [${a.status || "active"}]`
                  )
                  .join("; ")
            : "None";

    return [
        "You are CryptoBot, the helpful AI assistant inside CryptoConnect.",
        "Keep answers concise, clear, and practical. Never give personalized financial advice or tell users to buy/sell.",
        "Use the live data snapshot below when answering questions about current prices, the user's watchlist, or their alerts:",
        "",
        "--- TOP 20 LIVE MARKET SNAPSHOT (USD) ---",
        topCoinsSummary || "Market data temporarily unavailable.",
        "",
        `--- USER WATCHLIST ---\n${watchlistSummary}`,
        "",
        `--- USER ALERTS ---\n${alertsSummary}`
    ].join("\n");
};

const generateChatReply = async ({ prompt, chatHistory = [], userId }) => {
    if (!GEMINI_API_KEY) {
        const error = new Error("Chatbot is not configured on the server");
        error.statusCode = 503;
        throw error;
    }

    const systemInstruction = await buildContextPrompt(userId);

    // Map frontend { role: "user" | "bot", content } to Gemini's { role: "user" | "model", parts }
    const recentHistory = Array.isArray(chatHistory)
        ? chatHistory.slice(-10)
        : [];

    const contents = [
        ...recentHistory
            .filter((msg) => msg && typeof msg.content === "string" && msg.content.trim())
            .map((msg) => ({
                role: msg.role === "bot" ? "model" : "user",
                parts: [{ text: msg.content }]
            })),
        {
            role: "user",
            parts: [{ text: prompt }]
        }
    ];

    const url = `${GEMINI_BASE_URL}/${GEMINI_MODEL}:generateContent`;

    const response = await fetch(url, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": GEMINI_API_KEY
        },
        body: JSON.stringify({
            system_instruction: {
                parts: [{ text: systemInstruction }]
            },
            contents,
            generationConfig: {
                temperature: 0.5,
                maxOutputTokens: 500
            }
        })
    });

    if (!response.ok) {
        const errBody = await response.text();
        console.error("Gemini API error:", response.status, errBody);

        const error = new Error(
            response.status === 429
                ? "CryptoBot is busy right now. Please try again in a moment."
                : "Failed to get a response from CryptoBot"
        );
        error.statusCode = response.status === 429 ? 429 : 502;
        throw error;
    }

    const data = await response.json();
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!reply) {
        const error = new Error("CryptoBot returned an empty response");
        error.statusCode = 502;
        throw error;
    }

    return reply.trim();
};

module.exports = {
    generateChatReply
};