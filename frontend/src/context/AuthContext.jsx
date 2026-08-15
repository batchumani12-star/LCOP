import React, { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("lcop_token");
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get("/auth/me")
      .then((res) => setUser(res.data.data.user))
      .catch(() => localStorage.removeItem("lcop_token"))
      .finally(() => setLoading(false));
  }, []);

  async function login(email, password) {
    const res = await api.post("/auth/login", { email, password });
    const { token, user: loggedInUser } = res.data.data;
    localStorage.setItem("lcop_token", token);
    setUser(loggedInUser);
    return loggedInUser;
  }

  async function register(payload) {
    const res = await api.post("/auth/register", payload);
    const { token, user: newUser } = res.data.data;
    localStorage.setItem("lcop_token", token);
    setUser(newUser);
    return newUser;
  }

  async function updateProfile(payload) {
    const res = await api.put("/users/profile", payload);
    const { user: updatedUser } = res.data.data;
    setUser(updatedUser);
    return updatedUser;
  }

  function logout() {
    localStorage.removeItem("lcop_token");
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, updateProfile, logout, isAdmin: user?.role === "ADMIN" }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
