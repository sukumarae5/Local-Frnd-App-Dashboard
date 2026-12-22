import React, { createContext, useState, useCallback, useMemo } from "react";

export const AuthContext = createContext(null);

const STORAGE_KEY = "lokalfrnd_admin_auth";

const readStoredAdmin = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(readStoredAdmin);

  // Simple demo auth against the env-configured admin credentials.
  // Swap this out for a real auth.service.js API call whenever the backend is ready.
  const login = useCallback((email, password) => {
    const adminEmail = process.env.REACT_APP_ADMIN_EMAIL;
    const adminPassword = process.env.REACT_APP_ADMIN_PASSWORD;

    if (email === adminEmail && password === adminPassword) {
      const adminData = { email, name: "Admin" };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(adminData));
      setAdmin(adminData);
      return { success: true };
    }

    return { success: false, message: "Invalid email or password." };
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setAdmin(null);
  }, []);

  const value = useMemo(
    () => ({
      admin,
      isAuthenticated: Boolean(admin),
      login,
      logout,
    }),
    [admin, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
