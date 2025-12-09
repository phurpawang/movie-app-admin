import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { loginAdmin, setAuthToken } from "../services/api";

const AuthContext = createContext(null);
const SESSION_KEY = "adminSession";

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(null);
  const [admin, setAdmin] = useState(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(SESSION_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setToken(parsed.token);
        setAdmin(parsed.admin);
        setAuthToken(parsed.token);
      }
    } catch (error) {
      console.warn("Failed to read admin session", error);
    } finally {
      setInitializing(false);
    }
  }, []);

  const login = async (credentials) => {
    const { data } = await loginAdmin(credentials);
    if (!data?.token) {
      throw new Error(data?.message || "Login failed");
    }
    const payload = {
      token: data.token,
      admin: data.admin || { name: credentials.username, email: "" },
    };
    setToken(payload.token);
    setAdmin(payload.admin);
    setAuthToken(payload.token);
    localStorage.setItem(SESSION_KEY, JSON.stringify(payload));
    return payload;
  };

  const logout = () => {
    setToken(null);
    setAdmin(null);
    setAuthToken(null);
    localStorage.removeItem(SESSION_KEY);
  };

  const value = useMemo(
    () => ({ token, admin, login, logout, initializing }),
    [token, admin, initializing]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
};
