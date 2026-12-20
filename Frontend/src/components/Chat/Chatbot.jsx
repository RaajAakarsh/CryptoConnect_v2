import "./Chatbot.css";
import chatbot from "./../../assets/chatbot.png";
import send from "./../../assets/send.png";
import UserComment from "./UserComment";
import BotComment from "./BotComment";
import LoaderComment from "./LoaderComment";
import { useContext, useEffect, useRef, useState } from "react";
import { AuthContext } from "../../context/authContext";
import { useChat } from "./useChat";

const Chatbot = () => {
	const { chatHistory, isLoading, sendMessage, clearChat } = useChat();
	const textareaRef = useRef(null);
	const chatMessagesEndRef = useRef(null);
	const { isAuthenticated, user, chat } = useContext(AuthContext);
	const [userInput, setUserInput] = useState("");

	const maxLines = 7;
	const minHeight = 40;
	const lineHeight = 18;

	const resizeTextarea = () => {
		const textarea = textareaRef.current;
		if (!textarea) {
			return;
		}

		textarea.style.height = "auto";

		const numberOfLines = Math.min(
			Math.floor(textarea.scrollHeight / lineHeight),
			maxLines
		);

		textarea.style.height =
			numberOfLines <= 3
				? `${minHeight}px`
				: `${numberOfLines * lineHeight}px`;
	};

	const handleInput = (e) => {
		setUserInput(e.target.value);
		resizeTextarea();
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		if (!userInput.trim() || isLoading) {
			return;
		}

		const promptToSend = userInput;
		setUserInput("");

		if (textareaRef.current) {
			textareaRef.current.style.height = `${minHeight}px`;
		}

		await sendMessage(promptToSend);
	};

	const handleKeyDown = (e) => {
		if (e.key === "Enter" && !e.shiftKey) {
			e.preventDefault();
			handleSubmit(e);
		}
	};

	useEffect(() => {
		if (!isAuthenticated) {
			clearChat();
			setUserInput("");
		}
	}, [isAuthenticated, clearChat]);

	useEffect(() => {
		if (chatMessagesEndRef.current) {
			chatMessagesEndRef.current.scrollIntoView({
				behavior: "smooth",
				block: "end"
			});
		}
	}, [chatHistory, isLoading]);

	return (
		chat && (
			<div className="chatbot-outer-container">
				<div className="chatbot-upper">
					<div className="chatbot-image">
						<div className="chatbot-image-border">
							<img src={chatbot} alt="CryptoBot" />
						</div>
					</div>

					{isAuthenticated && (
						<div className="chatbot-header">
							<span id="name">Hi {user}!</span>
							<span id="query">How can I help you today?</span>
						</div>
					)}

					{isAuthenticated ? (
						<div className="chatbot-messages">
							{chatHistory.map((msg) =>
								msg.role === "user" ? (
									<UserComment key={msg.id} message={msg.content} />
								) : (
									<BotComment key={msg.id} message={msg.content} />
								)
							)}
							{isLoading && <LoaderComment />}
							<div ref={chatMessagesEndRef} />
						</div>
					) : (
						<div className="chatbot-header" id="query">
							Please Login to use this feature.
						</div>
					)}
				</div>

				{isAuthenticated && (
					<form onSubmit={handleSubmit}>
						<div className="chatbot-input">
							<textarea
								ref={textareaRef}
								placeholder="Message CryptoBot"
								value={userInput}
								onChange={handleInput}
								onKeyDown={handleKeyDown}
								disabled={isLoading}
							/>
							<button
								type="submit"
								style={{ border: "none" }}
								disabled={isLoading || !userInput.trim()}
							>
								<img src={send} alt="send" />
							</button>
						</div>
					</form>
				)}
			</div>
		)
	);
};

export default Chatbot;