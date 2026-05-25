// src/contexts/AuthContext.tsx
"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { login as loginAPI, loginEmpresa, loginAdmin, LoginCredentials, LoginResponse, getUserFullProfile } from "@/modules/auth/services/authService";

interface AuthContextType {
  user: LoginResponse["user"] | null;
  userData: LoginResponse["userData"] | null;
  token: string | null;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<LoginResponse["user"] | null>(null);
  const [userData, setUserData] = useState<LoginResponse["userData"] | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem("auth_token");
    const storedUser = localStorage.getItem("auth_user");
    const storedUserData = localStorage.getItem("auth_user_data");

    if (storedToken && storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        // Descarta sesiones corruptas (valor "undefined" guardado como string)
        if (parsedUser && typeof parsedUser === "object") {
          setToken(storedToken);
          setUser(parsedUser);
          if (storedUserData) {
            try {
              setUserData(JSON.parse(storedUserData));
            } catch {
              localStorage.removeItem("auth_user_data");
            }
          }
        } else {
          throw new Error("invalid session");
        }
      } catch {
        localStorage.removeItem("auth_token");
        localStorage.removeItem("auth_user");
        localStorage.removeItem("auth_user_data");
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (credentials: LoginCredentials) => {
    setIsLoading(true);
    try {
      const response =
        credentials.userType === "empresa"
          ? await loginEmpresa({ email: credentials.email, password: credentials.password })
          : credentials.userType === "admin"
          ? await loginAdmin({ email: credentials.email, password: credentials.password })
          : await loginAPI(credentials);
      setToken(response.token);
      setUser(response.user);
      
      if (response.userData) {
        setUserData(response.userData);
        localStorage.setItem("auth_user_data", JSON.stringify(response.userData));
      }
      
      localStorage.setItem("auth_token", response.token);
      localStorage.setItem("auth_user", JSON.stringify(response.user));
      
      // Redirigir según el rol
      if (response.user.role === "cliente") {
        window.location.href = "/user-profile";
      } else if (response.user.role === "empresa") {
        window.location.href = "/company/dashboard";
      } else if (response.user.role === "admin") {
window.location.href = "/admin/dashboard";
      }
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setUserData(null);
    localStorage.removeItem("auth_token");
    localStorage.removeItem("auth_user");
    localStorage.removeItem("auth_user_data");
    window.location.href = "/login";
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userData,
        token,
        isLoading,
        login,
        logout,
        isAuthenticated: !!token,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};