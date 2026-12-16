import { useState } from "react";
import { useEffect } from "react";


import {
  login as loginRequest,
  getMe,
  logout as logoutRequest,
} from "../services/auth.service";
import AuthContext from "./AuthContext";





export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkAuth() {
      try {
        const response = await getMe();
        setUser(response?.data || null);
      } catch (error) {
        console.log(error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    checkAuth();
  }, []);

  async function login(credentials) {
    const response = await loginRequest(credentials);

    setUser(response.user);

    return response.user;
  }

  async function logout() {
    try {
      await logoutRequest();
    } finally {
      setUser(null);
    }
  }

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
