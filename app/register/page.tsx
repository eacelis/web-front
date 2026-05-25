"use client";

import Register from "@/modules/auth/ui/register";

export default function RegisterPage() {
  return (
    <Register
      onLoginClick={() => {
        window.location.href = "/login";
      }}
    />
  );
}
