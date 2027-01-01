import API from "./api";

export const testBackendConnection = async () => {
    try {
        const response = await API.get("/health");

        console.log("Backend Connection Successful!");
        console.log("Response:", response.data);

        return response.data;
    } catch (error) {
        console.error(
            "Backend Connection Failed:",
            error.response?.data || error.message
        );

        throw error;
    }
};