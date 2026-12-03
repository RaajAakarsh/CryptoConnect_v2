import { AuthContext } from "../../context/authContext";
import { api } from "../../services/api";
import "./signUp.css";
import { useContext, useState } from "react";
import { toast } from "sonner";

const SignIn = () => {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [passwordError, setPasswordError] = useState(false);
	const [successMsg, setSuccessMsg] = useState(false);
	const [errorMsg, setErrorMsg] = useState("");
	const [loading, setLoading] = useState(false);

	const { setShowSignup, setShowSignin, setToken } =
		useContext(AuthContext);

	const handleHaveAcc = () => {
		setShowSignin(false);
		setShowSignup(true);
	};

	const handleBackgroundClick = (event) => {
		if (event.target === event.currentTarget) {
			setShowSignin(false);
		}
	};

	const handleSubmit = async (event) => {
		event.preventDefault();
		setLoading(true);

		const formData = {
			email,
			password,
		};

		try {
			const data = await api("/api/auth/signin", {
				method: "POST",
				body: JSON.stringify(formData),
			});

			const token = data.token;

			localStorage.setItem("token", token);

			setSuccessMsg(true);
			setErrorMsg("User signed in successfully!");
			toast.success("Signed in successfully!");

			setTimeout(() => {
				setToken(token);
				setShowSignin(false);
			}, 2000);

		} catch (error) {
			console.error("Error signing in:", error);
			toast.error(error.message || "Invalid email or password");

			setPasswordError(true);
			setErrorMsg(error.message);

		} finally {
			setLoading(false);
		}
	};

	return (
		<div
			className="sign-up-container"
			onClick={handleBackgroundClick}
		>
			<div className="sign-up-inner-container">
				<h2>Sign In</h2>
				<form onSubmit={handleSubmit}>
					<label htmlFor="email">Email:</label>
					<input
						type="email"
						id="email"
						name="email"
						value={email}
						onChange={(event) => setEmail(event.target.value)}
						required
					/>

					<label htmlFor="password">Password:</label>
					<input
						type="password"
						id="password"
						name="password"
						value={password}
						onChange={(event) => setPassword(event.target.value)}
						required
					/>

					{passwordError && !successMsg && (
						<p style={{ color: "red" }}>{errorMsg}</p>
					)}
					{successMsg && <p style={{ color: "green" }}>{errorMsg}</p>}

					<button type="submit">{loading ? "Loading..." : "Sign In"}</button>
				</form>
				<div className="go-to-sign-in">
					<p>Create a new account!</p>
					<button className="sign-up-form-have-acc" onClick={handleHaveAcc}>
						Sign Up
					</button>
				</div>
			</div>
		</div>
	);
};

export default SignIn;
