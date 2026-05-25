// src/modules/auth/hooks/useLogin.ts
"use client";

import { useState, useCallback } from "react";
import { useAuth } from "./useAuth";

interface UseLoginReturn {
  email: string;
  password: string;
  selectedUserType: "cliente" | "empresa" | "admin";
  showPassword: boolean;
  error: string | null;
  isLoading: boolean;
  setEmail: (email: string) => void;
  setPassword: (password: string) => void;
  setSelectedUserType: (type: "cliente" | "empresa" | "admin") => void;
  setShowPassword: (show: boolean) => void;
  toggleShowPassword: () => void;
  handleSubmit: (e: React.FormEvent) => Promise<void>;
}

export function useLogin(): UseLoginReturn {
  const { login, isLoading } = useAuth();
  const [selectedUserType, setSelectedUserType] = useState<"cliente" | "empresa" | "admin">("cliente");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleShowPassword = useCallback(() => {
    setShowPassword(prev => !prev);
  }, []);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    if (!email || !password) {
      setError("Por favor, completa todos los campos");
      return;
    }
    
    try {
      await login({ email, password, userType: selectedUserType });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al iniciar sesión");
    }
  }, [email, password, selectedUserType, login]);

  return {
    email,
    password,
    selectedUserType,
    showPassword,
    error,
    isLoading,
    setEmail,
    setPassword,
    setSelectedUserType,
    setShowPassword,
    toggleShowPassword,
    handleSubmit,
  };
}