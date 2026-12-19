import { useContext, useState, useEffect, useMemo } from "react";
import "./table.css";
import { CoinContext } from "../../context/coinContext";
import { AuthContext } from "../../context/authContext";
import { api } from "../../services/api";
import PriceCell from "./PriceCell";

import watchlist from "../../assets/watchlist.png";
import starred from "../../assets/starred.png";
import next from "../../assets/next.png";
import previous from "../../assets/Previous.png";
import not_starred from "../../assets/not_starred.png";
import { toast } from "sonner";

const PAGE_SIZE = 10;

const CryptoTable = ({ displayCoin }) => {
	const totalCoins = Array.isArray(displayCoin)
		? displayCoin.length
		: 0;

	const [startData, setStartData] = useState(0);
	const [endData, setEndData] = useState(10);
	const {
		currency,
		watchList,
		getWatchlistCoins
	} = useContext(CoinContext);
	const { isAuthenticated } = useContext(AuthContext);

	const handleNext = () => {
		if (startData + PAGE_SIZE >= totalCoins) {
			return;
		}

		setStartData(startData + PAGE_SIZE);
		setEndData(endData + PAGE_SIZE);
	};

	const handlePrev = () => {
		if (startData === 0) {
			return;
		}

		setStartData(startData - PAGE_SIZE);
		setEndData(endData - PAGE_SIZE);
	};

	const handleStarred = async (coin) => {
		if (!isAuthenticated || !coin?.id) {
			return;
		}

		try {
			const isStarred = watchList.includes(coin.id);

			if (isStarred) {
				await api(
					`/api/watchlist/${coin.id}`,
					{
						method: "DELETE"
					}
				);
				toast.info(`${coin.name} removed from watchlist`);
			} else {
				await api(
					"/api/watchlist",
					{
						method: "POST",
						body: JSON.stringify({
							coinGeckoId: coin.id,
							symbol: coin.symbol,
							name: coin.name,
							binanceSymbol:
								coin.binanceSymbol
						})
					}
				);
				toast.success(`${coin.name} added to watchlist`);
			}

			await getWatchlistCoins();
		} catch (error) {
			console.error(
				"Error updating watchlist:",
				error
			);
			toast.error(error.message || "Failed to update watchlist");
		}
	};

	const coinListKey = useMemo(() => {
		if (!Array.isArray(displayCoin)) {
			return "";
		}

		return displayCoin.map((coin) => coin.id).join("|");
	}, [displayCoin]);

	useEffect(() => {
		setStartData(0);
		setEndData(PAGE_SIZE);
	}, [coinListKey]);

	return (
		<>
			<div className="crypto-table-outer-container">
				<div className="crypto-table-container">
					<div
						className="crypto-table-layout"
						style={
							isAuthenticated
								? {
									gridTemplateColumns:
										"0.5fr 0.5fr 2fr 1.5fr 1.5fr 1.5fr 1.5fr 1.5fr",
								}
								: {
									gridTemplateColumns:
										"0.5fr 2fr 1.5fr 1.5fr 1.5fr 1.5fr 1.5fr",
								}
						}
					>
						<p id="table-col-1">#</p>
						{isAuthenticated && (
							<p id="table-col-8">
								<img src={watchlist} alt="" />
							</p>
						)}
						<p id="table-col-2">Coin</p>
						<p id="table-col-3">Price</p>
						<p id="table-col-4">24h</p>
						<p id="table-col-5">24h - high</p>
						<p id="table-col-6">24h - low</p>
						<p id="table-col-7">Market Cap</p>
					</div>
					{Array.isArray(displayCoin) ? (
						displayCoin.slice(startData, endData).map((item, index) => (
							<div
								className="crypto-table-layout"
								key={item.id}
								style={
									isAuthenticated
										? {
											gridTemplateColumns:
												"0.5fr 0.5fr 2fr 1.5fr 1.5fr 1.5fr 1.5fr 1.5fr",
										}
										: {
											gridTemplateColumns:
												"0.5fr 2fr 1.5fr 1.5fr 1.5fr 1.5fr 1.5fr",
										}
								}
							>
								<p id="table-col-1">{item.market_cap_rank}</p>
								{isAuthenticated && (
									<p id="table-col-8">
										<button onClick={() => handleStarred(item)}>
											<img
												src={
													watchList.includes(item.id) ? starred : not_starred
												}
												alt=""
											/>
										</button>
									</p>
								)}
								<div>
									<img src={item.image} alt="" />
									<p>{item.name + "  " + item.symbol.toUpperCase()}</p>
								</div>
								{/* <p id="table-col-3">
									{currency.symbol} {item.current_price.toLocaleString()}
								</p> */}
								<div id="table-col-3">
									<PriceCell
										price={item.current_price}
										currencySymbol={currency.symbol}
									/>
								</div>
								<p
									id="table-col-4"
									className={
										item.price_change_percentage_24h > 0
											? "crypto-table-layout-green"
											: "crypto-table-layout-red"
									}
								>
									{typeof item.price_change_percentage_24h === "number"
										? Math.floor(item.price_change_percentage_24h * 100) / 100
										: "0.00"}
								</p>
								<p id="table-col-5">{item.high_24h}</p>
								<p id="table-col-6">{item.low_24h}</p>
								<p id="table-col-7">
									{item.market_cap != null
										? `${currency.symbol} ${item.market_cap.toLocaleString()}`
										: "N/A"}
								</p>
							</div>
						))
					) : (
						<></>
					)}
					<div className="crypto-table-pagination-container">
						<div className="crypto-table-pagination">
							<button className="pagination-prev" onClick={handlePrev}>
								<img src={previous} alt="" />
							</button>
							<p>
								{totalCoins === 0
									? "0 - 0"
									: `${startData + 1} - ${Math.min(endData, totalCoins)}`}
							</p>
							<button className="pagination-next" onClick={handleNext}>
								<img src={next} alt="" />
							</button>
						</div>
					</div>
				</div>
			</div>
		</>
	);
};

export default CryptoTable;
