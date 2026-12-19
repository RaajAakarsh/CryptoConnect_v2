import "./portfolio.css";
import ParticlesComponent from "../Background/particles";
import { useContext, useMemo, useState } from "react";
import CryptoTable from "../CryptoTable/table";
import WatchlistTable from "../CryptoTable/watchlistTable";
import { CoinContext } from "../../context/coinContext";
import { AuthContext } from "../../context/authContext";
import Alert from "../Alerts/AlertPanel";

const Portfolio = () => {

	const particless = useMemo(
		() => <ParticlesComponent id="portfolio-particles" />,
		[]
	);

	const { allCoin, watchListDisp, loading, error } = useContext(CoinContext);
	const { isAuthenticated } = useContext(AuthContext);

	// const [displayCoin, setDisplayCoin] = useState([]);
	const [showAllCoins, setShowAllCoins] = useState(true);
	const [coinSearch, setCoinSearch] = useState("");
	const [showAlert, setShowAlert] = useState(false);

	const [searchQuery, setSearchQuery] = useState("");

	const displayCoin = useMemo(() => {
		const query = searchQuery.trim().toLowerCase();

		if (!query) {
			return allCoin;
		}

		return allCoin.filter((item) => {
			return (
				item.name.toLowerCase().includes(query) ||
				item.symbol.toLowerCase().includes(query)
			);
		});
	}, [allCoin, searchQuery]);

	const handleShowAllCoins = () => {
		setShowAllCoins(true);
	};

	const handleShowWatchlist = () => {
		setShowAllCoins(false);
	};

	// useEffect(() => {
	// 	setDisplayCoin(allCoin);
	// }, [allCoin]);

	const coinSearchFn = (event) => {
		const value = event.target.value;

		setCoinSearch(value);

		if (value === "") {
			setSearchQuery("");
		}
	};

	const handleCoinSearch = (event) => {
		event.preventDefault();
		setSearchQuery(coinSearch);
	};

	const handleAlert = () => {
		setShowAlert(!showAlert);
	}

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

						<div className="portfolio-table-switch-alerts">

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

							<button
								className="price-alert-button"
								onClick={handleAlert}
								style={{ background: "transparent", border: "orange solid 2px" }}
							>
								Price Alerts
							</button>


						</div>
					</div>
				)}

				{showAllCoins && (
					<CryptoTable displayCoin={displayCoin} />
				)}

				{!showAllCoins && (
					<WatchlistTable displayCoin={watchListDisp} />
				)}

				{showAlert && (
					<Alert onClose={() => setShowAlert(false)} />
				)}

			</div>

			{particless}
		</>
	);
};

export default Portfolio;
