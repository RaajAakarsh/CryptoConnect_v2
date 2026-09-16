import "./portfolio.css";
import ParticlesComponent from "../Background/particles";
import { useEffect, useContext, useMemo, useState } from "react";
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

	const [displayCoin, setDisplayCoin] = useState([]);
	const [showAllCoins, setShowAllCoins] = useState(true);
	const [coinSearch, setCoinSearch] = useState("");
	const [showAlert, setShowAlert] = useState(false);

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

		const coins = allCoin.filter((item) => {
			return (
				item.name.toLowerCase().includes(coinSearch.toLowerCase()) ||
				item.symbol.toLowerCase().includes(coinSearch.toLowerCase())
			);
		});

		setDisplayCoin(coins);
	};

	const handleAlert = () => {
		setShowAlert(!showAlert);
	}

	// if (loading) {
	// 	return <div>Loading market data...</div>;
	// }

	// if (error) {
	// 	return <div>Error loading market data: {error}</div>;
	// }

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
