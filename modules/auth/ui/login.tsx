// src/modules/auth/ui/Login.tsx
"use client";

import React from "react";
import Link from "next/link";
import { useLogin } from "../hooks/useLogin";
import { Eye, EyeOff, Mail, Lock, LogIn, ArrowLeft, User, Building2, Shield } from "lucide-react";
import Image from "next/image";

interface LoginProps {
  onSuccess?: () => void;
  onRegisterClick?: () => void;
  onForgotPasswordClick?: () => void;
}

const Login: React.FC<LoginProps> = ({
  onSuccess,
  onRegisterClick,
  onForgotPasswordClick,
}) => {
  const {
    email,
    password,
    selectedUserType,
    showPassword,
    error,
    isLoading,
    setEmail,
    setPassword,
    setSelectedUserType,
    toggleShowPassword,
    handleSubmit,
  } = useLogin();

  return (
    <div className="flex w-full min-h-screen items-center justify-center px-4 py-[109.5px] bg-[#f5f8f6] relative">
      {/* ... resto del JSX igual, pero usando las variables y funciones del hook */}
      <div className="flex flex-col max-w-md w-[448px] items-start gap-8 relative">
        {/* Logo y título */}
        <div className="flex flex-col items-center relative self-stretch w-full">
          <div className="flex flex-col w-16 h-20 items-start pt-0 pb-4 px-0 relative">
            <div className="flex w-16 h-16 items-center justify-center relative bg-[#14ec14] rounded-xl shadow-lg overflow-hidden">
              <Image
                src="/logo.png"
                alt="Crédito Libre Logo"
                width={64}
                height={64}
                className="object-cover"
                priority
              />
            </div>
          </div>
          {/* ... resto del JSX */}
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col items-start gap-8 p-8 relative self-stretch w-full bg-white rounded-xl border border-solid border-emerald-100 shadow-lg">
          {/* Selector de tipo de usuario */}
          <div className="flex flex-col w-full items-start gap-2">
            <label className="font-semibold text-emerald-900 text-sm">
              Tipo de usuario
            </label>
            <div className="flex gap-3 w-full">
              <button
                type="button"
                onClick={() => setSelectedUserType("cliente" as const)}
                className={`flex-1 py-2 px-4 rounded-lg border transition-all flex items-center justify-center gap-2 ${
                  selectedUserType === "cliente"
                    ? "bg-[#01c854] border-[#01c854] text-white"
                    : "bg-white border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                }`}
              >
                <User className="w-4 h-4" />
                Cliente
              </button>
              <button
                type="button"
                onClick={() => setSelectedUserType("empresa" as const)}
                className={`flex-1 py-2 px-4 rounded-lg border transition-all flex items-center justify-center gap-2 ${
                  selectedUserType === "empresa"
                    ? "bg-[#01c854] border-[#01c854] text-white"
                    : "bg-white border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                }`}
              >
                <Building2 className="w-4 h-4" />
                Empresa
              </button>
              <button
                type="button"
                onClick={() => setSelectedUserType("admin" as const)}
                className={`flex-1 py-2 px-4 rounded-lg border transition-all flex items-center justify-center gap-2 ${
                  selectedUserType === "admin"
                    ? "bg-[#01c854] border-[#01c854] text-white"
                    : "bg-white border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                }`}
              >
                <Shield className="w-4 h-4" />
                Admin
              </button>
            </div>
          </div>

          {/* Campos de email y password */}
          <div className="flex flex-col w-full items-start gap-6">
            <div className="flex flex-col items-start gap-2 relative self-stretch w-full">
              <label htmlFor="email" className="font-semibold text-emerald-900 text-sm">
                Correo electrónico
              </label>
              <div className="relative w-full">
                <div className="flex items-center pl-10 pr-4 py-3 w-full bg-[#ecfdf54c] rounded-lg border border-solid border-emerald-100 focus-within:border-[#01c854] transition-colors">
                  <Mail className="absolute left-3 w-4 h-4 text-emerald-400" />
                  <input
                    id="email"
                    className="w-full bg-transparent border-none outline-none font-normal text-emerald-800 text-base placeholder:text-emerald-300"
                    placeholder="nombre@ejemplo.com"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col items-start gap-2 relative self-stretch w-full">
              <div className="flex items-center justify-between w-full">
                <label htmlFor="password" className="font-semibold text-emerald-900 text-sm">
                  Contraseña
                </label>
                <button
                  type="button"
                  onClick={onForgotPasswordClick}
                  className="font-bold text-emerald-700 text-xs hover:underline"
                >
                  ¿Olvidaste tu contraseña?
                </button>
              </div>
              <div className="relative w-full">
                <div className="flex items-center pl-10 pr-12 py-3 w-full bg-[#ecfdf54c] rounded-lg border border-solid border-emerald-100 focus-within:border-[#01c854] transition-colors">
                  <Lock className="absolute left-3 w-4 h-4 text-emerald-400" />
                  <input
                    id="password"
                    className="w-full bg-transparent border-none outline-none font-normal text-emerald-800 text-base placeholder:text-emerald-300"
                    placeholder="••••••••"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={toggleShowPassword}
                    className="absolute right-3"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Eye className="w-4 h-4 text-emerald-400" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {error && (
              <div className="w-full p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-600 text-sm text-center">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="flex items-center justify-center gap-2 w-full py-4 bg-[#01c854] rounded-lg cursor-pointer transition-all hover:bg-[#00b048] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span className="font-bold text-emerald-950 text-base">
                    Iniciar sesión
                  </span>
                  <LogIn className="w-4 h-4 text-emerald-950" />
                </>
              )}
            </button>
          </div>

          {/* Registro */}
          <div className="flex flex-col w-full items-start pt-6 border-t border-emerald-100 gap-2">
            {selectedUserType !== "empresa" && selectedUserType !== "admin" && (
              <div className="flex flex-col items-center w-full">
                <p className="text-sm text-center text-[#065f4699]">
                  ¿No tienes una cuenta?{" "}
                  <button
                    type="button"
                    onClick={onRegisterClick}
                    className="font-bold text-[#10b77f] hover:underline"
                  >
                    Regístrate como cliente
                  </button>
                </p>
              </div>
            )}
            {selectedUserType === "empresa" && (
              <div className="flex flex-col items-center w-full">
                <p className="text-sm text-center text-[#065f4699]">
                  ¿Empresa nueva?{" "}
                  <a
                    href="/register/empresa"
                    className="font-bold text-[#10b77f] hover:underline"
                  >
                    Registrar empresa
                  </a>
                </p>
              </div>
            )}
          </div>
        </form>

        {/* Footer links */}
        <div className="flex items-center justify-center gap-6 w-full">
          <a href="#" className="text-xs text-[#065f4666] hover:text-emerald-700">
            Privacidad
          </a>
          <a href="#" className="text-xs text-[#065f4666] hover:text-emerald-700">
            Términos
          </a>
          <a href="#" className="text-xs text-[#065f4666] hover:text-emerald-700">
            Soporte
          </a>
        </div>
      </div>

      <div className="flex items-center gap-2 absolute top-8 left-8">
        <ArrowLeft className="w-4 h-4 text-emerald-400" />
        <Link href="/" className="font-semibold text-[#065f4699] text-sm hover:text-emerald-700">
          Regresar al inicio
        </Link>
      </div>
    </div>
  );
};

export default Login;