import React, { createContext, useContext, useState, useEffect } from "react";
import { api } from "../services/api";
import { autoCloseCashSession } from "../services/cashService";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      if (token) {
        try {
          const userData = await api.getMe(token);
          setUser(userData);
        } catch (error) {
          console.error("Failed to authenticate token", error);
          logout();
        }
      }
      setLoading(false);
    };

    initAuth();
  }, [token]);

  const login = async (username, password) => {
    try {
      const data = await api.login(username, password);
      setToken(data.access_token);
      localStorage.setItem("token", data.access_token);
      
      const userData = await api.getMe(data.access_token);
      setUser(userData);
      return true;
    } catch (error) {
      console.error("Login failed", error);
      throw error;
    }
  };

  const register = async (username, email, password, role = "customer") => {
    try {
      const data = await api.register({ username, email, password, role });
      setToken(data.access_token);
      localStorage.setItem("token", data.access_token);

      const userData = await api.getMe(data.access_token);
      setUser(userData);
      return true;
    } catch (error) {
      console.error("Registration failed", error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      if (user?.role === "user" || user?.role === "admin") {
        await autoCloseCashSession();
      }
    } catch (e) {
      console.warn("Auto close shift error on logout:", e);
    } finally {
      setToken(null);
      setUser(null);
      localStorage.removeItem("token");
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
