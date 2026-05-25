// app/search-products/page.tsx
"use client";

import { useAuth } from "@/modules/auth/hooks/useAuth";
import SearchProducts from "@/modules/products/pages/searchProducts";
import { Sidebar } from "@/shared/ui/sideBar";

export default function SearchProductsPage() {
  const { user, userData, isLoading, logout } = useAuth();

  const handleSignOut = () => {
    logout();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-red-500">No hay sesión activa. Por favor inicia sesión.</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100%', overflow: 'hidden' }}>
      <Sidebar 
        role={user.role} 
        onSignOut={handleSignOut}
      />
      <div style={{ 
        flex: 1, 
        overflow: 'auto',
        backgroundColor: '#f5f5f5'
      }}>
        <SearchProducts
          userName={user.name || "Juana Pérez"}
          userScore={typeof userData?.score === "number" ? userData.score : 742}
          userAvatar={user.avatar || ""}
          userId={user.id}
        />
      </div>
    </div>
  );
}
