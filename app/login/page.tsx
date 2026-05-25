// app/login/page.tsx
"use client";

import Login from "@/modules/auth/ui/login";

export default function LoginPage() {
  const handleRegisterClick = () => {
    window.location.href = "/register";
  };

  const handleForgotPasswordClick = () => {
    window.location.href = "/forgot-password";
  };

  return (
    <Login
      onRegisterClick={handleRegisterClick}
      onForgotPasswordClick={handleForgotPasswordClick}
    />
  );
}