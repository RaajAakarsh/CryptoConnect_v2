import { useEffect, useRef } from "react";

const useMarketWebSocket = ({ onTicker }) => {
    const socketRef = useRef(null);
    const reconnectTimeoutRef = useRef(null);

    useEffect(() => {
        let shouldReconnect = true;

        const connect = () => {
            const protocol =
                window.location.protocol === "https:" ? "wss:" : "ws:";

            const socketUrl =
                `${protocol}//${window.location.host}/ws/market`;

            const socket = new WebSocket(socketUrl);

            socketRef.current = socket;

            socket.onopen = () => {
                console.log("Market WebSocket connected");
            };

            socket.onmessage = (event) => {
                try {
                    const ticker = JSON.parse(event.data);

                    if (ticker?.symbol && typeof onTicker === "function") {
                        onTicker(ticker);
                    }
                } catch (error) {
                    console.error(
                        "Failed to parse market WebSocket message:",
                        error
                    );
                }
            };

            socket.onerror = (error) => {
                console.error("Market WebSocket error:", error);
            };

            socket.onclose = () => {
                console.log("Market WebSocket disconnected");

                if (!shouldReconnect) {
                    return;
                }

                reconnectTimeoutRef.current = setTimeout(() => {
                    connect();
                }, 3000);
            };
        };

        connect();

        return () => {
            shouldReconnect = false;

            if (reconnectTimeoutRef.current) {
                clearTimeout(reconnectTimeoutRef.current);
            }

            if (socketRef.current) {
                socketRef.current.close();
            }

            socketRef.current = null;
        };
    }, [onTicker]);
};

export default useMarketWebSocket;