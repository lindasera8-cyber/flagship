import { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("fcx_token"));
  const [loading, setLoading] = useState(true);
  const [pendingTrackingNumber, setPendingTrackingNumber] = useState(
    sessionStorage.getItem("fcx_pending_tracking") || null
  );

  useEffect(() => {
    const validateToken = async () => {
      if (token) {
        try {
          const response = await axios.get(`${API}/auth/me`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          setUser(response.data);
        } catch (error) {
          // Token invalid, clear it
          localStorage.removeItem("fcx_token");
          setToken(null);
          setUser(null);
        }
      }
      setLoading(false);
    };

    validateToken();
  }, [token]);

  const login = async (email, password) => {
    const response = await axios.post(`${API}/auth/login`, { email, password });
    const { access_token, user: userData } = response.data;
    localStorage.setItem("fcx_token", access_token);
    setToken(access_token);
    setUser(userData);
    return userData;
  };

  const register = async (email, password, name) => {
    const response = await axios.post(`${API}/auth/register`, {
      email,
      password,
      name,
    });
    const { access_token, user: userData } = response.data;
    localStorage.setItem("fcx_token", access_token);
    setToken(access_token);
    setUser(userData);
    return userData;
  };

  const logout = () => {
    localStorage.removeItem("fcx_token");
    sessionStorage.removeItem("fcx_pending_tracking");
    setToken(null);
    setUser(null);
    setPendingTrackingNumber(null);
  };

  const getAuthHeaders = () => {
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  // Store tracking number for after login
  const setTrackingForLogin = (trackingNumber) => {
    sessionStorage.setItem("fcx_pending_tracking", trackingNumber);
    setPendingTrackingNumber(trackingNumber);
  };

  // Clear pending tracking number
  const clearPendingTracking = () => {
    sessionStorage.removeItem("fcx_pending_tracking");
    setPendingTrackingNumber(null);
  };

  // Get and clear pending tracking (for use after login)
  const consumePendingTracking = () => {
    const tracking = pendingTrackingNumber;
    clearPendingTracking();
    return tracking;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        getAuthHeaders,
        isAuthenticated: !!user,
        isAdmin: user?.role === "admin",
        pendingTrackingNumber,
        setTrackingForLogin,
        clearPendingTracking,
        consumePendingTracking,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
