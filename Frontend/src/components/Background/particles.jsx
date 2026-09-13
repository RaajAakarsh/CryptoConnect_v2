import Particles from "@tsparticles/react";
import { useCallback, useMemo } from "react";
import { loadSlim } from "@tsparticles/slim";

const ParticlesComponent = (props) => {
	const particlesInit = useCallback(async (engine) => {
		await loadSlim(engine);
	}, []);

	const particlesLoaded = useCallback(async (container) => {
		console.log("Particles loaded", container);
	}, []);

	const options = useMemo(
		() => ({
			background: {
				color: "#000000",
				image: "",
				position: "50% 50%",
				repeat: "no-repeat",
				size: "cover",
			},

			fpsLimit: 120,

			interactivity: {
				events: {
					onClick: {
						enable: true,
						mode: "repulse",
					},

					onHover: {
						enable: true,
						mode: "grab",
					},
				},

				modes: {
					push: {
						distance: 200,
						duration: 15,
					},

					grab: {
						distance: 150,
					},

					repulse: {
						distance: 200,
						duration: 0.4,
					},
				},
			},

			particles: {
				color: {
					value: "#FFFFFF",
				},

				links: {
					color: "#FFFFFF",
					distance: 200,
					enable: true,
					opacity: 0.3,
					width: 1,
				},

				move: {
					direction: "none",
					enable: true,
					outModes: {
						default: "bounce",
					},
					random: true,
					speed: 2,
					straight: false,
				},

				number: {
					density: {
						enable: true,
					},
					value: 100,
				},

				opacity: {
					value: 1,
				},

				shape: {
					type: "circle",
				},

				size: {
					value: {
						min: 0,
						max: 3,
					},
				},
			},

			detectRetina: true,
		}),
		[]
	);

	return (
		<Particles
			id={props.id || "tsparticles"}
			init={particlesInit}
			particlesLoaded={particlesLoaded}
			options={options}
		/>
	);
};

export default ParticlesComponent;