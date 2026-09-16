import { useEffect, useRef, useState } from "react";

const PriceCell = ({ price, currencySymbol = "$" }) => {
	const [animClass, setAnimClass] = useState("");
	const prevPriceRef = useRef(price);

	useEffect(() => {
		if (prevPriceRef.current !== undefined && prevPriceRef.current !== price) {
			const isUp = Number(price) > Number(prevPriceRef.current);
			setAnimClass(isUp ? "tick-flash-up" : "tick-flash-down");

			const timer = setTimeout(() => {
				setAnimClass("");
			}, 800);

			prevPriceRef.current = price;
			return () => clearTimeout(timer);
		}
		prevPriceRef.current = price;
	}, [price]);

	return (
		<span className={`price-badge ${animClass}`}>
			{currencySymbol} {typeof price === "number" ? price.toLocaleString() : price}
		</span>
	);
};

export default PriceCell;