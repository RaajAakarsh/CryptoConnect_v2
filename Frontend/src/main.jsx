import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

import CoinContextProvider from "./context/coinContext.jsx";
import AuthContextProvider from "./context/authContext.jsx";

import { ParticlesProvider } from "@tsparticles/react";
import { loadSlim } from "@tsparticles/slim";

const particlesInit = async (engine) => {
	await loadSlim(engine);
};

createRoot(document.getElementById("root")).render(
	<StrictMode>
		<ParticlesProvider init={particlesInit}>
			<AuthContextProvider>
				<CoinContextProvider>
					<App />
				</CoinContextProvider>
			</AuthContextProvider>
		</ParticlesProvider>
	</StrictMode>
);