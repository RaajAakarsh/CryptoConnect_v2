import { useCallback, useState } from "react";
import { toast } from "sonner";
import { api } from "../../services/api";

const useChat = () => {
	const [chatHistory, setChatHistory] = useState([]);
	const [isLoading, setIsLoading] = useState(false);

	const sendMessage = useCallback(
		async (rawPrompt) => {
			const prompt = rawPrompt.trim();
			if (!prompt || isLoading) {
				return false;
			}

			const userMessage = {
				id: crypto.randomUUID(),
				role: "user",
				content: prompt
			};

			const historySnapshot = chatHistory.map(({ role, content }) => ({
				role,
				content
			}));

			setChatHistory((prev) => [...prev, userMessage]);
			setIsLoading(true);

			try {
				const result = await api("/api/chat", {
					method: "POST",
					body: JSON.stringify({
						prompt,
						chatHistory: historySnapshot
					})
				});

				setChatHistory((prev) => [
					...prev,
					{
						id: crypto.randomUUID(),
						role: "bot",
						content: result.response
					}
				]);

				return true;
			} catch (error) {
				console.error("Chat error:", error);
				toast.error(error.message || "CryptoBot failed to respond");

				setChatHistory((prev) => [
					...prev,
					{
						id: crypto.randomUUID(),
						role: "bot",
						content:
							"Sorry, I couldn't process that right now. Please try again."
					}
				]);

				return false;
			} finally {
				setIsLoading(false);
			}
		},
		[chatHistory, isLoading]
	);

	const clearChat = useCallback(() => {
		setChatHistory([]);
	}, []);

	return {
		chatHistory,
		isLoading,
		sendMessage,
		clearChat
	};
};

export { useChat };