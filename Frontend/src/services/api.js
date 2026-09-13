const VITE_API_URL = import.meta.env.VITE_API_URL;

export const api = async (endpoint, options = {}) => {
    const response = await fetch(
        `${VITE_API_URL}${endpoint}`,
        {
            ...options,
            headers: {
                "Content-Type": "application/json",
                ...options.headers
            }
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
    }

    return data;
};