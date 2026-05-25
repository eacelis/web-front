"use client";

import { useAuth } from "@/modules/auth/hooks/useAuth";
import { Sidebar } from "@/shared/ui/sideBar";
import OpenFinancePage from "@/modules/open-finance/pages/openFinancePage";
import { useRouter } from "next/navigation";

export default function OpenFinanceRoute() {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-950">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-400">Cargando...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    router.push("/login");
    return null;
  }

  return (
    <div style={{ display: "flex", height: "100vh", width: "100%", overflow: "hidden" }}>
      <Sidebar role={user.role} onSignOut={logout} />
      <div style={{ flex: 1, overflow: "auto", backgroundColor: "#020617" }}>
        <OpenFinancePage userId={user.id} />
      </div>
    </div>
  );
}
