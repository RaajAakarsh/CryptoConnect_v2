import "./portfolio.css";
import ParticlesComponent from "../Background/particles";
import { useEffect, useContext, useMemo, useState } from "react";
import CryptoTable from "../CryptoTable/table";
import WatchlistTable from "../CryptoTable/watchlistTable";
// import { CoinContext } from "../../context/coinContext";
// import { AuthContext } from "../../context/authContext";

const dummyCoins = [
	{
		id: "bitcoin",
		name: "Bitcoin",
		symbol: "btc",
		image: "https://assets.coingecko.com/coins/images/1/large/bitcoin.png",
		market_cap_rank: 1,
		current_price: 77282,
		price_change_percentage_24h: 0.16,
		high_24h: 79607,
		low_24h: 76393,
		market_cap: 1552131733959,
	},
	{
		id: "ethereum",
		name: "Ethereum",
		symbol: "eth",
		image: "https://assets.coingecko.com/coins/images/279/large/ethereum.png",
		market_cap_rank: 2,
		current_price: 2523.01,
		price_change_percentage_24h: 2.36,
		high_24h: 2647.68,
		low_24h: 2442.02,
		market_cap: 307940673481,
	},
	{
		id: "tether",
		name: "Tether",
		symbol: "usdt",
		image: "https://assets.coingecko.com/coins/images/325/large/Tether.png",
		market_cap_rank: 3,
		current_price: 1,
		price_change_percentage_24h: 0.02,
		high_24h: 0.99993,
		low_24h: 0.999515,
		market_cap: 183484344252,
	},
	{
		id: "binancecoin",
		name: "BNB",
		symbol: "bnb",
		image: "https://assets.coingecko.com/coins/images/825/large/bnb-icon2_2x.png",
		market_cap_rank: 4,
		current_price: 733.77,
		price_change_percentage_24h: 2.89,
		high_24h: 740.12,
		low_24h: 709.23,
		market_cap: 97700465413,
	},
	{
		id: "ripple",
		name: "XRP",
		symbol: "xrp",
		image: "https://assets.coingecko.com/coins/images/44/large/xrp-symbol-white-128.png",
		market_cap_rank: 5,
		current_price: 1.37,
		price_change_percentage_24h: 1.31,
		high_24h: 1.43,
		low_24h: 1.32,
		market_cap: 85983278079,
	},
	{
		id: "usd-coin",
		name: "USDC",
		symbol: "usdc",
		image: "https://assets.coingecko.com/coins/images/6319/large/USD_Coin_icon.png",
		market_cap_rank: 6,
		current_price: 1,
		price_change_percentage_24h: 0,
		high_24h: 0.999952,
		low_24h: 0.999751,
		market_cap: 74319268958,
	},
	{
		id: "solana",
		name: "Solana",
		symbol: "sol",
		image: "https://assets.coingecko.com/coins/images/4128/large/solana.png",
		market_cap_rank: 7,
		current_price: 186.42,
		price_change_percentage_24h: -1.24,
		high_24h: 191.84,
		low_24h: 181.23,
		market_cap: 91234876543,
	},
	{
		id: "dogecoin",
		name: "Dogecoin",
		symbol: "doge",
		image: "https://assets.coingecko.com/coins/images/5/large/dogecoin.png",
		market_cap_rank: 8,
		current_price: 0.18,
		price_change_percentage_24h: 3.42,
		high_24h: 0.19,
		low_24h: 0.17,
		market_cap: 26789123456,
	},
	{
		id: "cardano",
		name: "Cardano",
		symbol: "ada",
		image: "https://assets.coingecko.com/coins/images/975/large/cardano.png",
		market_cap_rank: 9,
		current_price: 0.74,
		price_change_percentage_24h: -0.87,
		high_24h: 0.76,
		low_24h: 0.71,
		market_cap: 26345123456,
	},
	{
		id: "avalanche-2",
		name: "Avalanche",
		symbol: "avax",
		image: "https://assets.coingecko.com/coins/images/12559/large/Avalanche_Circle_RedWhite_Trans.png",
		market_cap_rank: 10,
		current_price: 38.62,
		price_change_percentage_24h: 1.76,
		high_24h: 39.91,
		low_24h: 37.45,
		market_cap: 15987123456,
	},
];

const dummyCoins2 = [
	{
		id: "tether",
		name: "Tether",
		symbol: "usdt",
		image: "https://assets.coingecko.com/coins/images/325/large/Tether.png",
		market_cap_rank: 3,
		current_price: 1,
		price_change_percentage_24h: 0.02,
		high_24h: 0.99993,
		low_24h: 0.999515,
		market_cap: 183484344252,
	},
	{
		id: "binancecoin",
		name: "BNB",
		symbol: "bnb",
		image: "https://assets.coingecko.com/coins/images/825/large/bnb-icon2_2x.png",
		market_cap_rank: 4,
		current_price: 733.77,
		price_change_percentage_24h: 2.89,
		high_24h: 740.12,
		low_24h: 709.23,
		market_cap: 97700465413,
	},
	{
		id: "ripple",
		name: "XRP",
		symbol: "xrp",
		image: "https://assets.coingecko.com/coins/images/44/large/xrp-symbol-white-128.png",
		market_cap_rank: 5,
		current_price: 1.37,
		price_change_percentage_24h: 1.31,
		high_24h: 1.43,
		low_24h: 1.32,
		market_cap: 85983278079,
	},
	{
		id: "solana",
		name: "Solana",
		symbol: "sol",
		image: "https://assets.coingecko.com/coins/images/4128/large/solana.png",
		market_cap_rank: 7,
		current_price: 186.42,
		price_change_percentage_24h: -1.24,
		high_24h: 191.84,
		low_24h: 181.23,
		market_cap: 91234876543,
	},
	{
		id: "dogecoin",
		name: "Dogecoin",
		symbol: "doge",
		image: "https://assets.coingecko.com/coins/images/5/large/dogecoin.png",
		market_cap_rank: 8,
		current_price: 0.18,
		price_change_percentage_24h: 3.42,
		high_24h: 0.19,
		low_24h: 0.17,
		market_cap: 26789123456,
	}
];

const Portfolio = () => {
	const particless = useMemo(
		() => <ParticlesComponent id="portfolio-particles" />,
		[]
	);

	// const { allCoin, watchListDisp } = useContext(CoinContext);
	// const { isAuthenticated } = useContext(AuthContext);

	const [displayCoin, setDisplayCoin] = useState([]);
	const [showAllCoins, setShowAllCoins] = useState(true);
	const [coinSearch, setCoinSearch] = useState("");

	// >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>
	const isAuthenticated = true; // Replace with actual authentication logic
	const allCoin = dummyCoins;
	const watchListDisp = dummyCoins2;
	// >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>

	const handleShowAllCoins = () => {
		setShowAllCoins(true);
	};

	const handleShowWatchlist = () => {
		setShowAllCoins(false);
	};

	useEffect(() => {
		setDisplayCoin(allCoin);
	}, [allCoin]);

	const coinSearchFn = (event) => {
		setCoinSearch(event.target.value);

		if (event.target.value === "") {
			setDisplayCoin(allCoin);
		}
	};

	const handleCoinSearch = async (event) => {
		event.preventDefault();

		const coins = await allCoin.filter((item) => {
			return item.name
				.toLowerCase()
				.includes(coinSearch.toLowerCase());
		});

		setDisplayCoin(coins);
	};

	return (
		<>
			<div className="portfolio-container">
				<div className="portfolio-header">
					<p>Explore, Invest and Connect with CryptoConnect</p>

					<form onSubmit={handleCoinSearch}>
						<input
							onChange={coinSearchFn}
							value={coinSearch}
							type="text"
							placeholder="Search"
							required
						/>
						<button type="submit">Search</button>
					</form>

				</div>

				{isAuthenticated && (
					<div className="portfolio-table-switch">

						<button
							onClick={handleShowAllCoins}
							style={{
								backgroundSize: showAllCoins
									? undefined
									: "0% 0%",
								border: showAllCoins
									? undefined
									: "orange solid 2px",
								backgroundColor: "transparent",
								transition: "backgroundColor 3s, border 2s",
							}}
						>
							All Coins
						</button>

						<button
							onClick={handleShowWatchlist}
							style={{
								backgroundSize: !showAllCoins
									? undefined
									: "0% 0%",
								border: !showAllCoins
									? undefined
									: "orange solid 2px",
								backgroundColor: "transparent",
								transition: "backgroundColor 3s, border 2s",

							}}
						>
							Your Watchlist
						</button>

					</div>
				)}

				{showAllCoins && (
					<CryptoTable displayCoin={displayCoin} />
				)}

				{!showAllCoins && (
					<WatchlistTable displayCoin={watchListDisp} />
				)}

			</div>

			{particless}
		</>
	);
};

export default Portfolio;