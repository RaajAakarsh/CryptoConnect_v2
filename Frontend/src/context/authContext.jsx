import { createContext, useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";
import { toast } from "sonner";

export const AuthContext = createContext();

const AuthContextProvider = (props) => {
	const [showSignup, setShowSignup] = useState(false);
	const [showSignin, setShowSignin] = useState(false);
	const [isAuthenticated, setisAuthenticated] = useState(false);
	const [token, setToken] = useState(localStorage.getItem("token") || "");
	const [user, setUser] = useState("");
	const [chat, setChat] = useState(false);

	// useEffect(() => {
	// 	if (localStorage.getItem("token")) {
	// 		setisAuthenticated(true);
	// 		setShowSignin(false);
	// 		setShowSignup(false);
	// 	} else {
	// 		setShowSignup(false);
	// 		setShowSignin(false);
	// 		setisAuthenticated(false);
	// 	}

	// 	if (token && typeof token === "string" && token !== "") {
	// 		try {
	// 			const decodedToken = jwtDecode(token);
	// 			const isExpired = decodedToken.exp * 1000 < Date.now();
	// 			if (isExpired) {
	// 				localStorage.removeItem("token");
	// 				setisAuthenticated(false);
	// 			} 

	// 			if (decodedToken) {
	// 				setUser(decodedToken.firstname);
	// 			}
	// 		} catch (error) {
	// 			console.error("Failed to decode token:", error);
	// 		}
	// 	}
	// }, [token]);

	useEffect(() => {
		if (!token || typeof token !== "string") {
			setisAuthenticated(false);
			setUser("");
			setShowSignup(false);
			setShowSignin(false);
			return;
		}

		try {
			const decodedToken = jwtDecode(token);
			const isExpired =
				typeof decodedToken?.exp === "number" &&
				decodedToken.exp * 1000 < Date.now();

			if (isExpired) {
				localStorage.removeItem("token");
				setToken("");
				setisAuthenticated(false);
				setUser("");
				toast.error("Session expired. Please sign in again.", {
					id: "auth-expired"
				});
				return;
			}

			setisAuthenticated(true);
			setShowSignin(false);
			setShowSignup(false);
			setUser(decodedToken.firstname || decodedToken.email || "");
		} catch (error) {
			console.error("Failed to decode token:", error);
			localStorage.removeItem("token");
			setToken("");
			setisAuthenticated(false);
			setUser("");
		}
	}, [token]);

	const contextValue = {
		showSignup,
		showSignin,
		isAuthenticated,
		token,
		setShowSignup,
		setShowSignin,
		setToken,
		setUser,
		user,
		chat,
		setChat,
	};

	return (
		<AuthContext.Provider value={contextValue}>
			{props.children}
		</AuthContext.Provider>
	);
};

export default AuthContextProvider;
