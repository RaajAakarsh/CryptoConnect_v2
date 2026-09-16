import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useState
} from "react";

import { AuthContext } from "./authContext";
import { api } from "../services/api";
import useMarketWebSocket from "../hooks/useMarketWebSocket";

export const CoinContext = createContext();

const CoinContextProvider = (props) => {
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