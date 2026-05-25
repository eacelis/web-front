"use client";

import RegisterEmpresa from "@/modules/auth/ui/registerEmpresa";
import { useRouter } from "next/navigation";

export default function RegisterEmpresaPage() {
  const router = useRouter();
  return <RegisterEmpresa onLoginClick={() => router.push("/login")} />;
}
