import React, { createContext, useState, useContext, useEffect } from "react";
import api from "../services/api";  // Import từ file api chung

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const response = await api.get("/admin/me");
        setUser(response.data);
        localStorage.setItem("user", JSON.stringify(response.data));
      } catch (error) {
        setUser(null);
        localStorage.removeItem("user");
      } finally {
        setLoading(false);
      }
    };
    checkSession();
  }, []);

  const login = async (login_name, password) => {
    setLoading(true);
    try {
      const response = await api.post("/admin/login", { login_name, password });
      setUser(response.data);
      localStorage.setItem("user", JSON.stringify(response.data));
      return { success: true, user: response.data };
    } catch (error) {
      return { success: false, error: error.response?.data?.error || "Login failed" };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await api.post("/admin/logout");
    } catch (error) {
      console.error("Logout error:", error);
    }
    setUser(null);
    localStorage.removeItem("user");
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};