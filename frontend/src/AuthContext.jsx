import { createContext, useState, useEffect } from "react";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(null);
    const [authLoading, setAuthLoading] = useState(true);

    // Check whether user is already logged in
    const checkAuth = async () => {
        try {

            const response = await fetch(
                "http://localhost:3000/api/auth/me",
                {
                    credentials: "include"
                }
            );

            if (response.ok) {
                const data = await response.json();
                setUser(data);
            } else {
                setUser(null);
            }

        } catch (error) {
            console.log("Authentication error:", error);
            setUser(null);
        } finally {
            setAuthLoading(false);
        }
    };

    useEffect(() => {
        checkAuth();
    }, []);

    return (
        <AuthContext.Provider value={{ user, setUser, authLoading }}>
            {children}
        </AuthContext.Provider>
    );
};