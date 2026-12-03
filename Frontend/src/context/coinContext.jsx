import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useRef,
	useState
} from "react";
import { toast } from "sonner";

import { AuthContext } from "./authContext";
import { api } from "../services/api";
import useMarketWebSocket from "../hooks/useMarketWebSocket";

export const CoinContext = createContext();

const CoinContextProvider = (props) => {
	const knownTriggeredIdsRef = useRef(new Set());
	const hasInitializedAlertsRef = useRef(false);
	const { token } = useContext(AuthContext);

	const [allCoin, setAllCoin] = useState([]);
	const [watchList, setWatchList] = useState([]);
	const [watchListDisp, setWatchListDisp] = useState([]);

	const [currency, setCurrency] = useState({
		name: "usd",
		symbol: "$"
	});

	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");

	const fetchAllCoin = async () => {
		try {
			setLoading(true);
			setError("");

			const data = await api("/api/coins");

			setAllCoin(Array.isArray(data) ? data : []);
		} catch (error) {
			console.error("Error fetching market data:", error);
			setError(error.message);
		} finally {
			setLoading(false);
		}
	};

	const getWatchlistCoins = async () => {
		if (!token) {
			setWatchList([]);
			return;
		}

		try {
			const data = await api("/api/watchlist");

			const watchlistIds = Array.isArray(data)
				? data.map((item) =>
					typeof item === "string"
						? item
						: item.coinGeckoId
				)
				: [];

			setWatchList(watchlistIds);
		} catch (error) {
			console.error("Error getting watchlist:", error);
			setWatchList([]);
		}
	};

	const handleTicker = useCallback((ticker) => {
		setAllCoin((currentCoins) =>
			currentCoins.map((coin) => {
				if (coin.binanceSymbol !== ticker.symbol) {
					return coin;
				}

				return {
					...coin,
					current_price: ticker.price,
					price_change_24h: ticker.priceChange,
					price_change_percentage_24h:
						ticker.priceChangePercent,
					high_24h: ticker.high24h,
					low_24h: ticker.low24h
				};
			})
		);
	}, []);

	useMarketWebSocket({
		onTicker: handleTicker
	});

	useEffect(() => {
		fetchAllCoin();
	}, []);

	useEffect(() => {
		getWatchlistCoins();
	}, [token]);

	useEffect(() => {
		if (!token) {
			knownTriggeredIdsRef.current.clear();
			hasInitializedAlertsRef.current = false;
			return;
		}

		const checkTriggeredAlerts = async () => {
			try {
				const alerts = await api("/api/alerts");
				if (!Array.isArray(alerts)) {
					return;
				}

				const triggeredAlerts = alerts.filter(
					(alert) =>
						alert.status === "triggered" || alert.triggered === true
				);

				if (!hasInitializedAlertsRef.current) {
					triggeredAlerts.forEach((alert) =>
						knownTriggeredIdsRef.current.add(alert._id)
					);
					hasInitializedAlertsRef.current = true;
					return;
				}

				for (const alert of triggeredAlerts) {
					if (!knownTriggeredIdsRef.current.has(alert._id)) {
						knownTriggeredIdsRef.current.add(alert._id);

						const displayPrice =
							alert.triggeredPrice ?? alert.targetPrice;

						toast.success(
							`${alert.symbol.toUpperCase()} hit $${Number(displayPrice).toLocaleString()}!`,
							{
								description: `Alert triggered (${alert.condition} $${Number(alert.targetPrice).toLocaleString()})`,
								duration: 8000
							}
						);
					}
				}
			} catch (error) {
				console.error("Error polling alerts:", error);
			}
		};

		checkTriggeredAlerts();
		const intervalId = setInterval(checkTriggeredAlerts, 10000);

		return () => clearInterval(intervalId);
	}, [token]);

	useEffect(() => {
		const filteredCoins = allCoin.filter((coin) =>
			watchList.includes(coin.id)
		);

		setWatchListDisp(filteredCoins);
	}, [allCoin, watchList]);

	const contextValue = {
		allCoin,
		setAllCoin,

		currency,
		// setCurrency,

		watchList,
		setWatchList,

		watchListDisp,

		loading,
		error,

		fetchAllCoin,
		getWatchlistCoins
	};

	return (
		<CoinContext.Provider value={contextValue}>
			{props.children}
		</CoinContext.Provider>
	);
};

export default CoinContextProvider;