// modules/auth/ui/admin-login.tsx
"use client";

import React from "react";
import { useState, useCallback } from "react";
import { useAuth } from "../hooks/useAuth";
import { Eye, EyeOff, Mail, Lock, LogIn, Shield, ArrowLeft } from "lucide-react";
import Link from "next/link";

const AdminLogin = () => {
  const { login, isLoading } = useAuth();
  const [email, setEmail] = useState("admin@creditolibre.com");
  const [password, setPassword] = useState("123456");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const demoCredentials = [
    { email: "admin@creditolibre.com", password: "123456", label: "Admin Principal" },
    { email: "admin2@creditolibre.com", password: "admin123", label: "Admin Dos" },
    { email: "superadmin@test.com", password: "super456", label: "Super Admin" }
  ];

  const fillDemoCredentials = useCallback((demo: typeof demoCredentials[0]) => {
    setEmail(demo.email);
    setPassword(demo.password);
    setError(null);
  }, []);

  const toggleShowPassword = () => setShowPassword(prev => !prev);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email || !password) {
      setError("Completa todos los campos");
      return;
    }

    try {
      await login({ email, password, userType: "admin" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al iniciar sesión");
    }
  };

  return (
    <div className="flex w-full min-h-screen items-center justify-center px-4 py-[109.5px] bg-gradient-to-br from-slate-50 to-emerald-50 relative">
      <div className="flex flex-col max-w-md w-[448px] items-start gap-8 relative">
        {/* Header */}
        <div className="flex flex-col items-center relative self-stretch w-full">
          <div className="flex w-16 h-16 items-center justify-center relative bg-emerald-500 rounded-xl shadow-lg overflow-hidden">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-emerald-900 mt-4">Panel de Administración</h1>
          <p className="text-sm text-emerald-600 mt-1">Inicia sesión con tus credenciales admin</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col items-start gap-6 p-8 relative self-stretch w-full bg-white rounded-xl border border-solid border-emerald-100 shadow-xl">
          {/* Email */}
          <div className="flex flex-col items-start gap-2 relative self-stretch w-full">
            <label htmlFor="email" className="font-semibold text-emerald-900 text-sm">
              Correo electrónico
            </label>
            <div className="relative w-full">
              <div className="flex items-center pl-10 pr-4 py-3 w-full bg-[#ecfdf54c] rounded-lg border border-solid border-emerald-100 focus-within:border-emerald-500 transition-colors">
                <Mail className="absolute left-3 w-4 h-4 text-emerald-400" />
                <input
                  id="email"
                  className="w-full bg-transparent border-none outline-none font-normal text-emerald-800 text-base placeholder:text-emerald-300"
                  placeholder="admin@creditolibre.com"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Password */}
          <div className="flex flex-col items-start gap-2 relative self-stretch w-full">
            <label htmlFor="password" className="font-semibold text-emerald-900 text-sm">
              Contraseña
            </label>
            <div className="relative w-full">
              <div className="flex items-center pl-10 pr-12 py-3 w-full bg-[#ecfdf54c] rounded-lg border border-solid border-emerald-100 focus-within:border-emerald-500 transition-colors">
                <Lock className="absolute left-3 w-4 h-4 text-emerald-400" />
                <input
                  id="password"
                  className="w-full bg-transparent border-none outline-none font-normal text-emerald-800 text-base placeholder:text-emerald-300"
                  placeholder="••••••••"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button type="button" onClick={toggleShowPassword} className="absolute right-3">
                  {showPassword ? <EyeOff className="w-4 h-4 text-emerald-400" /> : <Eye className="w-4 h-4 text-emerald-400" />}
                </button>
              </div>
            </div>
          </div>

          {/* Demo Credentials */}
          <div className="w-full">
            <label className="font-semibold text-emerald-900 text-sm block mb-2">
              Credenciales de prueba
            </label>
            <div className="grid grid-cols-1 gap-2">
              {demoCredentials.map((demo, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => fillDemoCredentials(demo)}
                  className="flex items-center justify-between w-full p-3 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition-all text-left text-sm text-emerald-800"
                >
                  <span>{demo.label}: <strong>{demo.email}</strong></span>
                  <span className="text-xs bg-emerald-100 px-2 py-1 rounded-full">{demo.password}</span>
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="w-full p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600 text-sm text-center">{error}</p>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={isLoading}
            className="flex items-center justify-center gap-2 w-full py-4 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <LogIn className="w-4 h-4" />
                Iniciar sesión Admin
              </>
            )}
          </button>
        </form>

        <div className="flex items-center justify-center gap-6 w-full text-xs">
          <Link href="/login" className="text-emerald-600 hover:text-emerald-700 font-semibold">
            Login Usuario
          </Link>
        </div>

        <div className="flex items-center gap-2 absolute top-8 left-8">
          <ArrowLeft className="w-4 h-4 text-emerald-400" />
          <Link href="/" className="font-semibold text-emerald-600 hover:text-emerald-700 text-sm">
            Regresar al inicio
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;

