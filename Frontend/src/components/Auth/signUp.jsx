import { AuthContext } from "../../context/authContext";
import { api } from "../../services/api";
import "./signUp.css";
import { useContext, useState } from "react";
import { toast } from "sonner";

const SignUp = () => {
	const [email, setEmail] = useState("");
	const [firstname, setFirstname] = useState("");
	const [city, setCity] = useState("");
	const [password, setPassword] = useState("");
	const [recheckPassword, setRecheckPassword] = useState("");
	const [passwordError, setPasswordError] = useState(false);
	const [successMsg, setSuccessMsg] = useState(false);
	const [errorMsg, setErrorMsg] = useState("");
	const [loading, setLoading] = useState(false);

	const { setShowSignup, setShowSignin, setToken } =
		useContext(AuthContext);

	const handleHaveAcc = () => {
		setShowSignin(true);
		setShowSignup(false);
	};

	const handleBackgroundClick = (event) => {
		if (event.target === event.currentTarget) {
			setShowSignup(false);
		}
	};

	const handleSubmit = async (event) => {
		setLoading(true);
		event.preventDefault();

		if (password.length < 8 || recheckPassword.length < 8) {
			setPasswordError(true);
			setErrorMsg("Password must be atleast 8 characters");
			toast.warning("Password must be at least 8 characters");
			setLoading(false)
		} else if (password !== recheckPassword) {
			setPasswordError(true);
			setErrorMsg("Passwords Do Not Match");
			toast.error("Passwords do not match");
			setLoading(false);
		} else {

			const formData = {
				email,
				firstname,
				password,
				city,
			};
			try {
				const data = await api("/api/auth/signup", {
					method: "POST",
					body: JSON.stringify(formData),
					headers: {
						"Content-Type": "application/json",
					},
				})

				const token = data.token;

				localStorage.setItem("token", token);

				setSuccessMsg(true);
				setErrorMsg("User signed up successfully!");
				toast.success("Account created! Welcome to CryptoConnect.");

				setTimeout(() => {
					setToken(token);
					setShowSignin(false);
				}, 2000);

			} catch (error) {
				console.error("Error signing up :", error);
				toast.error(error.message || "Sign up failed");

				setPasswordError(true);
				setErrorMsg(error.message);
			} finally {
				setLoading(false);
			}

		}
	};

	return (
		<div
			className="sign-up-container"
			onClick={handleBackgroundClick}
		>
			<div className="sign-up-inner-container">
				<h2>Sign Up</h2>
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

					<label htmlFor="firstname">First Name:</label>
					<input
						type="text"
						id="firstname"
						name="firstname"
						value={firstname}
						onChange={(event) => setFirstname(event.target.value)}
						required
					/>

					<label htmlFor="city">City:</label>
					<input
						type="text"
						id="city"
						name="city"
						value={city}
						onChange={(event) => setCity(event.target.value)}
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

					<label htmlFor="recheckPassword">Re-enter Password:</label>
					<input
						type="password"
						id="recheckPassword"
						name="recheckPassword"
						value={recheckPassword}
						onChange={(event) => setRecheckPassword(event.target.value)}
						required
					/>
					{passwordError && !successMsg && (
						<p style={{ color: "red" }}>{errorMsg}</p>
					)}
					{successMsg && <p style={{ color: "green" }}>{errorMsg}</p>}

					<button type="submit">{loading ? "Loading..." : "Sign Up"}</button>
				</form>

				<div className="go-to-sign-in">
					<p>Already have an account?</p>
					<button className="sign-up-form-have-acc" onClick={handleHaveAcc}>
						Sign In
					</button>
				</div>
			</div>
		</div>
	);
};

export default SignUp;
