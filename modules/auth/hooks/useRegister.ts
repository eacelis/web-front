"use client";

import { useState, useCallback } from "react";
import { register as registerAPI, DocumentType } from "@/modules/auth/services/authService";

export function useRegister() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [documentType, setDocumentType] = useState<DocumentType>("CC");
  const [documentNumber, setDocumentNumber] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [country, setCountry] = useState("Colombia");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const toggleShowPassword = useCallback(() => setShowPassword((p) => !p), []);
  const toggleShowConfirmPassword = useCallback(() => setShowConfirmPassword((p) => !p), []);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setError(null);

      if (!firstName || !lastName || !email || !password || !confirmPassword) {
        setError("Por favor, completa todos los campos obligatorios");
        return;
      }
      if (!documentNumber || !birthDate || !country) {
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
        await registerAPI({
          firstName,
          lastName,
          email,
          password,
          documentType,
          documentNumber,
          birthDate,
          country,
          city: city || undefined,
          address: address || undefined,
          phone: phone || undefined,
          termsAccepted,
        });
        setSuccess(true);
        setTimeout(() => {
          window.location.href = "/login";
        }, 2000);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Error al registrar usuario");
      } finally {
        setIsLoading(false);
      }
    },
    [firstName, lastName, email, password, confirmPassword, documentType, documentNumber, birthDate, country, city, address, phone, termsAccepted],
  );

  return {
    firstName, setFirstName,
    lastName, setLastName,
    email, setEmail,
    password, setPassword,
    confirmPassword, setConfirmPassword,
    documentType, setDocumentType,
    documentNumber, setDocumentNumber,
    birthDate, setBirthDate,
    country, setCountry,
    city, setCity,
    address, setAddress,
    phone, setPhone,
    showPassword, showConfirmPassword,
    termsAccepted, setTermsAccepted,
    error, isLoading, success,
    toggleShowPassword, toggleShowConfirmPassword,
    handleSubmit,
  };
}
