"use client";

import { useAuth } from "@/modules/auth/hooks/useAuth";
import { useAdminStats } from "@/modules/admin/hooks/useAdminStats";
import Link from 'next/link';
import { Sidebar } from '@/shared/ui/sideBar';
import { Shield, Users, Settings, LogOut, BarChart3, Building2 } from 'lucide-react';

export default function AdminDashboard() {
  const { user, logout, isLoading } = useAuth();
  const { stats, loading: statsLoading } = useAdminStats();

  if (isLoading) {
    return (
      <div className="flex min-h-screen bg-[#f4f6f8]">
        <Sidebar role="admin" className="min-h-screen" />
        <main className="flex-1 px-6 py-6 flex items-center justify-center bg-gray-50">
          Cargando...
        </main>
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="flex min-h-screen bg-[#f4f6f8]">
        <Sidebar role="admin" className="min-h-screen" />
        <main className="flex-1 px-6 py-6 flex items-center justify-center text-red-600 bg-gray-50">
          Acceso denegado. Solo para administradores.
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#f4f6f8]">
      <Sidebar role="admin" className="min-h-screen" />
      <main className="flex-1 px-6 py-6">
        <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4 flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Shield className="w-8 h-8 text-emerald-500" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Dashboard Admin</h1>
              <p className="text-sm text-gray-500">Bienvenido, {user.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <BarChart3 className="w-5 h-5 text-gray-400" />
            <button
              onClick={logout}
              className="flex items-center gap-2 text-gray-700 hover:text-gray-900 px-3 py-2 rounded-lg hover:bg-gray-100 transition-all"
            >
              <LogOut className="w-4 h-4" />
              Salir
            </button>
          </div>
        </header>

        <div className="flex-1">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-emerald-100 rounded-lg">
                  <Users className="w-6 h-6 text-emerald-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Total Clientes</p>
                  <p className="text-3xl font-bold text-gray-900">
                    {statsLoading ? "..." : stats?.clients ?? 0}
                  </p>
                </div>
              </div>
            </div>
            <Link href="/admin/empresas" className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-indigo-100 rounded-lg">
                  <Building2 className="w-6 h-6 text-indigo-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Empresas</p>
                  <p className="text-3xl font-bold text-gray-900">
                    {statsLoading ? "..." : stats?.companies ?? 0}
                  </p>
                </div>
              </div>
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Acciones Rápidas</h2>
              <div className="grid grid-cols-2 gap-4">
                <Link href="/admin/users" className="group flex flex-col items-center p-6 border-2 border-dashed border-gray-200 rounded-lg hover:border-emerald-300 hover:bg-emerald-50 transition-all">
                  <Users className="w-10 h-10 text-gray-400 group-hover:text-emerald-500 mb-3" />
                  <span className="font-medium text-gray-900 group-hover:text-emerald-600">Gestionar Usuarios</span>
                </Link>
                <Link href="/admin/empresas" className="group flex flex-col items-center p-6 border-2 border-dashed border-gray-200 rounded-lg hover:border-indigo-300 hover:bg-indigo-50 transition-all">
                  <Settings className="w-10 h-10 text-gray-400 group-hover:text-indigo-500 mb-3" />
                  <span className="font-medium text-gray-900 group-hover:text-indigo-600">Empresas</span>
                </Link>
              </div>
            </div>
            <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white p-8 rounded-xl shadow-lg">
              <h2 className="text-2xl font-bold mb-4">Nivel de Admin</h2>
              <div className="space-y-4">
                <div>
                  <p className="text-emerald-100 opacity-90">Nivel: <span className="font-bold">Admin</span></p>
                  <p className="text-sm text-emerald-200">Permisos: <span className="font-mono bg-emerald-400/20 px-2 py-1 rounded">all</span></p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}