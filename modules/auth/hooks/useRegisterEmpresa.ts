"use client";

import { useState, useCallback } from "react";
import { registerEmpresa } from "@/modules/auth/services/authService";

export function useRegisterEmpresa() {
  const [companyName, setCompanyName]           = useState("");
  const [nit, setNit]                           = useState("");
  const [representativeName, setRepresentativeName] = useState("");
  const [email, setEmail]                       = useState("");
  const [password, setPassword]                 = useState("");
  const [confirmPassword, setConfirmPassword]   = useState("");
  const [phone, setPhone]                       = useState("");
  const [industry, setIndustry]                 = useState("");
  const [city, setCity]                         = useState("");
  const [address, setAddress]                   = useState("");
  const [website, setWebsite]                   = useState("");
  const [showPassword, setShowPassword]         = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [termsAccepted, setTermsAccepted]       = useState(false);
  const [error, setError]                       = useState<string | null>(null);
  const [isLoading, setIsLoading]               = useState(false);
  const [success, setSuccess]                   = useState(false);

  const toggleShowPassword        = useCallback(() => setShowPassword((p) => !p), []);
  const toggleShowConfirmPassword = useCallback(() => setShowConfirmPassword((p) => !p), []);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!companyName || !nit || !representativeName || !email || !password || !confirmPassword) {
      setError("Por favor, completa todos los campos obligatorios");
      return;
    }
    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden");
      return;
    }
    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres");
      return;
    }
    if (!termsAccepted) {
      setError("Debes aceptar los términos y condiciones");
      return;
    }

    setIsLoading(true);
    try {
      await registerEmpresa({
        companyName,
        nit,
        email,
        password,
        representativeName,
        phone:    phone    || undefined,
        industry: industry || undefined,
        city:     city     || undefined,
        address:  address  || undefined,
        website:  website  || undefined,
      });
      setSuccess(true);
      setTimeout(() => { window.location.href = "/login"; }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al registrar la empresa");
    } finally {
      setIsLoading(false);
    }
  }, [companyName, nit, representativeName, email, password, confirmPassword, phone, industry, city, address, website, termsAccepted]);

  return {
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
  };
}
