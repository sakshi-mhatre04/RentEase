import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

import API from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(null);
    const [token, setToken] = useState(
        () => localStorage.getItem("token")
    );

    const [loading, setLoading] = useState(true);

    // FETCH LOGGED-IN USER PROFILE
    const fetchUser = async () => {
        try {
            const response = await API.get("/auth/profile");

            const userData =
                response.data.user || response.data;

            setUser(userData);

            return userData;

        } catch (error) {
            console.error(
                "Profile Fetch Error:",
                error.response?.data || error.message
            );

            localStorage.removeItem("token");
            setToken(null);
            setUser(null);

            return null;
        }
    };

    // CHECK EXISTING LOGIN WHEN APP STARTS
    useEffect(() => {
        const checkAuthentication = async () => {

            const savedToken = localStorage.getItem("token");

            if (savedToken) {
                await fetchUser();
            }

            setLoading(false);
        };

        checkAuthentication();
    }, []);

    // CUSTOMER LOGIN
    const login = async (credentials) => {

        const response = await API.post(
            "/auth/login",
            credentials
        );

        const receivedToken = response.data.token;

        if (!receivedToken) {
            throw new Error("Login token was not received.");
        }

        localStorage.setItem("token", receivedToken);
        setToken(receivedToken);

        const userData = await fetchUser();

        if (!userData) {
            throw new Error("Unable to retrieve user profile.");
        }

        return userData;
    };

    // CUSTOMER REGISTRATION
    const register = async (userData) => {

        const response = await API.post(
            "/auth/register",
            userData
        );

        const receivedToken = response.data.token;

        if (receivedToken) {

            localStorage.setItem("token", receivedToken);
            setToken(receivedToken);

            const profile = await fetchUser();

            return profile || response.data.user;
        }

        return response.data;
    };

    // LOGOUT
    const logout = () => {

        localStorage.removeItem("token");

        setToken(null);
        setUser(null);
    };

    // REFRESH USER PROFILE
    const refreshUser = async () => {
        return await fetchUser();
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                loading,
                isAuthenticated: !!user,
                login,
                register,
                logout,
                refreshUser
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

// CUSTOM AUTHENTICATION HOOK
export const useAuth = () => {

    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth must be used inside AuthProvider"
        );
    }

    return context;
};