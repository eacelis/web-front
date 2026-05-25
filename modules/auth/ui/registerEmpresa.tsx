"use client";

import React from "react";
import { useRegisterEmpresa } from "../hooks/useRegisterEmpresa";
import {
  Eye, EyeOff, Mail, Lock, ArrowLeft, CheckCircle,
  Phone, MapPin, Building2, Globe, Hash, User, Briefcase,
} from "lucide-react";
import Image from "next/image";

interface RegisterEmpresaProps {
  onLoginClick?: () => void;
}

const inputCls =
  "w-full bg-transparent border-none outline-none font-normal text-emerald-800 text-base placeholder:text-emerald-300";
const fieldWrap =
  "flex items-center pl-10 pr-4 py-3 w-full bg-[#ecfdf54c] rounded-lg border border-solid border-emerald-100 focus-within:border-[#01c854] transition-colors";

const INDUSTRIES = [
  "Tecnología", "Finanzas", "Salud", "Educación", "Comercio",
  "Manufactura", "Construcción", "Transporte", "Turismo", "Otro",
];

const RegisterEmpresa: React.FC<RegisterEmpresaProps> = ({ onLoginClick }) => {
  const {
    companyName, setCompanyName,
    nit, setNit,
    representativeName, setRepresentativeName,
    email, setEmail,
    password, setPassword,
    confirmPassword, setConfirmPassword,
    phone, setPhone,
    industry, setIndustry,
    city, setCity,
    address, setAddress,
    website, setWebsite,
    showPassword, showConfirmPassword,
    termsAccepted, setTermsAccepted,
    error, isLoading, success,
    toggleShowPassword, toggleShowConfirmPassword,
    handleSubmit,
  } = useRegisterEmpresa();

  if (success) {
    return (
      <div className="flex w-full min-h-screen items-center justify-center px-4 bg-[#f5f8f6]">
        <div className="flex flex-col items-center gap-4 text-center max-w-sm">
          <CheckCircle className="w-16 h-16 text-[#01c854]" />
          <h2 className="text-2xl font-bold text-emerald-900">¡Empresa registrada!</h2>
          <p className="text-sm text-emerald-700">Tu empresa ha sido registrada exitosamente. Redirigiendo al inicio de sesión...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex w-full min-h-screen items-center justify-center px-4 py-16 bg-[#f5f8f6] relative">
      <div className="flex flex-col max-w-lg w-full items-start gap-8 relative">

        {/* Logo */}
        <div className="flex flex-col items-center relative self-stretch w-full">
          <div className="flex flex-col w-16 h-20 items-start pt-0 pb-4 px-0 relative">
            <div className="flex w-16 h-16 items-center justify-center relative bg-[#14ec14] rounded-xl shadow-lg overflow-hidden">
              <Image src="/logo.png" alt="Crédito Libre Logo" width={64} height={64} className="object-cover" priority />
            </div>
          </div>
          <h1 className="font-bold text-emerald-900 text-2xl text-center">Registrar empresa</h1>
          <p className="text-sm text-center text-[#065f4699] mt-1">
            Accede al portal empresarial de Crédito Libre
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col items-start gap-5 p-8 relative self-stretch w-full bg-white rounded-xl border border-solid border-emerald-100 shadow-lg"
        >
          {/* ── Información de la empresa ── */}
          <p className="text-xs font-semibold text-emerald-500 uppercase tracking-widest w-full">
            Información de la empresa
          </p>

          {/* Razón social */}
          <div className="flex flex-col gap-1.5 w-full">
            <label className="font-semibold text-emerald-900 text-sm">
              Razón social <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <div className={fieldWrap}>
                <Building2 className="absolute left-3 w-4 h-4 text-emerald-400" />
                <input
                  className={inputCls}
                  placeholder="Empresa S.A.S."
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  autoComplete="organization"
                />
              </div>
            </div>
          </div>

          {/* NIT / Sector */}
          <div className="grid grid-cols-2 gap-3 w-full">
            <div className="flex flex-col gap-1.5">
              <label className="font-semibold text-emerald-900 text-sm">
                NIT <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <div className={fieldWrap}>
                  <Hash className="absolute left-3 w-4 h-4 text-emerald-400" />
                  <input
                    className={inputCls}
                    placeholder="900123456-7"
                    type="text"
                    value={nit}
                    onChange={(e) => setNit(e.target.value)}
                  />
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="font-semibold text-emerald-900 text-sm">
                Sector / Industria
              </label>
              <div className="relative">
                <div className={fieldWrap}>
                  <Briefcase className="absolute left-3 w-4 h-4 text-emerald-400" />
                  <select
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    className="w-full bg-transparent border-none outline-none font-normal text-emerald-800 text-base cursor-pointer"
                  >
                    <option value="">Selecciona</option>
                    {INDUSTRIES.map((i) => (
                      <option key={i} value={i}>{i}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Representante legal */}
          <div className="flex flex-col gap-1.5 w-full">
            <label className="font-semibold text-emerald-900 text-sm">
              Representante legal <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <div className={fieldWrap}>
                <User className="absolute left-3 w-4 h-4 text-emerald-400" />
                <input
                  className={inputCls}
                  placeholder="Nombre completo del representante"
                  type="text"
                  value={representativeName}
                  onChange={(e) => setRepresentativeName(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* ── Contacto ── */}
          <p className="text-xs font-semibold text-emerald-500 uppercase tracking-widest w-full pt-1">
            Contacto
          </p>

          {/* Email */}
          <div className="flex flex-col gap-1.5 w-full">
            <label className="font-semibold text-emerald-900 text-sm">
              Correo corporativo <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <div className={fieldWrap}>
                <Mail className="absolute left-3 w-4 h-4 text-emerald-400" />
                <input
                  className={inputCls}
                  placeholder="contacto@empresa.com"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>
            </div>
          </div>

          {/* Teléfono / Sitio web */}
          <div className="grid grid-cols-2 gap-3 w-full">
            <div className="flex flex-col gap-1.5">
              <label className="font-semibold text-emerald-900 text-sm">
                Teléfono <span className="text-emerald-300 font-normal">(opcional)</span>
              </label>
              <div className="relative">
                <div className={fieldWrap}>
                  <Phone className="absolute left-3 w-4 h-4 text-emerald-400" />
                  <input
                    className={inputCls}
                    placeholder="+57 601 123 4567"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="font-semibold text-emerald-900 text-sm">
                Sitio web <span className="text-emerald-300 font-normal">(opcional)</span>
              </label>
              <div className="relative">
                <div className={fieldWrap}>
                  <Globe className="absolute left-3 w-4 h-4 text-emerald-400" />
                  <input
                    className={inputCls}
                    placeholder="www.empresa.com"
                    type="url"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Ciudad / Dirección */}
          <div className="grid grid-cols-2 gap-3 w-full">
            <div className="flex flex-col gap-1.5">
              <label className="font-semibold text-emerald-900 text-sm">
                Ciudad <span className="text-emerald-300 font-normal">(opcional)</span>
              </label>
              <div className="relative">
                <div className={fieldWrap}>
                  <MapPin className="absolute left-3 w-4 h-4 text-emerald-400" />
                  <input
                    className={inputCls}
                    placeholder="Bogotá"
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="font-semibold text-emerald-900 text-sm">
                Dirección <span className="text-emerald-300 font-normal">(opcional)</span>
              </label>
              <div className="relative">
                <div className={fieldWrap}>
                  <MapPin className="absolute left-3 w-4 h-4 text-emerald-400" />
                  <input
                    className={inputCls}
                    placeholder="Cra 7 #12-34"
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* ── Seguridad ── */}
          <p className="text-xs font-semibold text-emerald-500 uppercase tracking-widest w-full pt-1">
            Seguridad
          </p>

          {/* Contraseña */}
          <div className="flex flex-col gap-1.5 w-full">
            <label className="font-semibold text-emerald-900 text-sm">
              Contraseña <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <div className={`${fieldWrap} pr-12`}>
                <Lock className="absolute left-3 w-4 h-4 text-emerald-400" />
                <input
                  className={inputCls}
                  placeholder="Mínimo 6 caracteres"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                />
                <button type="button" onClick={toggleShowPassword} className="absolute right-3">
                  {showPassword ? <EyeOff className="w-4 h-4 text-emerald-400" /> : <Eye className="w-4 h-4 text-emerald-400" />}
                </button>
              </div>
            </div>
          </div>

          {/* Confirmar contraseña */}
          <div className="flex flex-col gap-1.5 w-full">
            <label className="font-semibold text-emerald-900 text-sm">
              Confirmar contraseña <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <div className={`${fieldWrap} pr-12`}>
                <Lock className="absolute left-3 w-4 h-4 text-emerald-400" />
                <input
                  className={inputCls}
                  placeholder="Repite tu contraseña"
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                />
                <button type="button" onClick={toggleShowConfirmPassword} className="absolute right-3">
                  {showConfirmPassword ? <EyeOff className="w-4 h-4 text-emerald-400" /> : <Eye className="w-4 h-4 text-emerald-400" />}
                </button>
              </div>
            </div>
          </div>

          {/* Términos */}
          <div className="flex items-start gap-3 w-full">
            <input
              id="terms-empresa"
              type="checkbox"
              checked={termsAccepted}
              onChange={(e) => setTermsAccepted(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-[#01c854] cursor-pointer"
            />
            <label htmlFor="terms-empresa" className="text-sm text-[#065f4699] cursor-pointer leading-relaxed">
              Acepto los{" "}
              <a href="#" className="font-bold text-[#10b77f] hover:underline">Términos y Condiciones</a>{" "}
              y la{" "}
              <a href="#" className="font-bold text-[#10b77f] hover:underline">Política de Privacidad</a>{" "}
              del portal empresarial
            </label>
          </div>

          {/* Error */}
          {error && (
            <div className="w-full p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600 text-sm text-center">{error}</p>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={isLoading}
            className="flex items-center justify-center gap-2 w-full py-4 bg-[#01c854] rounded-lg cursor-pointer transition-all hover:bg-[#00b048] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <span className="font-bold text-emerald-950 text-base">Registrar empresa</span>
            )}
          </button>

          {/* Link a login */}
          <div className="flex flex-col w-full items-start pt-4 border-t border-emerald-100">
            <div className="flex flex-col items-center w-full">
              <p className="text-sm text-center text-[#065f4699]">
                ¿Ya tienes una cuenta empresarial?{" "}
                <button
                  type="button"
                  onClick={onLoginClick}
                  className="font-bold text-[#10b77f] hover:underline"
                >
                  Inicia sesión
                </button>
              </p>
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="flex items-center justify-center gap-6 w-full">
          <a href="#" className="text-xs text-[#065f4666] hover:text-emerald-700">Privacidad</a>
          <a href="#" className="text-xs text-[#065f4666] hover:text-emerald-700">Términos</a>
          <a href="#" className="text-xs text-[#065f4666] hover:text-emerald-700">Soporte</a>
        </div>
      </div>

      {/* Botón regresar */}
      <div className="flex items-center gap-2 absolute top-8 left-8">
        <ArrowLeft className="w-4 h-4 text-emerald-400" />
        <a href="/login" className="font-semibold text-[#065f4699] text-sm hover:text-emerald-700">
          Regresar al login
        </a>
      </div>
    </div>
  );
};

export default RegisterEmpresa;
