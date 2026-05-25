"use client";

import { useState, useMemo } from "react";
import { useAuth } from "@/modules/auth/hooks/useAuth";
import { useAdminEmpresas } from "@/modules/admin/hooks/useAdminEmpresas";
import { Sidebar } from "@/shared/ui/sideBar";
import {
  Building2,
  CheckCircle,
  DollarSign,
  Search,
  XCircle,
} from "lucide-react";

const PAGE_SIZE = 8;
const formatCOP = (v: number) =>
  new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", minimumFractionDigits: 0 }).format(v);

const getBadgeColor = (i: number) => {
  const t = [
    "bg-sky-500/15 text-sky-700",
    "bg-teal-500/15 text-teal-700",
    "bg-emerald-500/15 text-emerald-700",
    "bg-amber-500/15 text-amber-700",
    "bg-purple-500/15 text-purple-700",
  ];
  return t[i % t.length];
};
const getInitials = (n: string) => n.split(" ").slice(0, 2).map((p) => p[0]?.toUpperCase() ?? "").join("");

export default function EmpresasAdminPage() {
  const { user, logout, isLoading: authLoading } = useAuth();
  const { data, loading, error, toggleActive } = useAdminEmpresas();

  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const companies = data?.companies ?? [];
  const stats = useMemo(() => ({
    totalCompanies: data?.totalCompanies ?? 0,
    activeCompanies: data?.activeCompanies ?? 0,
    totalProductValue: data?.totalProductValue ?? 0,
  }), [data]);

  const filtered = useMemo(() => {
    const t = search.toLowerCase().trim();
    if (!t) return companies;
    return companies.filter(
      (c) => c.name.toLowerCase().includes(t) || c.nit.toLowerCase().includes(t) || c.email.toLowerCase().includes(t),
    );
  }, [companies, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const page = Math.min(currentPage, totalPages);
  const paginated = useMemo(() => filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), [filtered, page]);

  if (authLoading) {
    return (
      <div className="flex h-screen overflow-hidden bg-[#eef3f7]">
        <Sidebar role="admin" className="min-h-screen" />
        <main className="flex-1 flex items-center justify-center text-slate-500">Cargando...</main>
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="flex h-screen overflow-hidden bg-[#eef3f7]">
        <Sidebar role="admin" className="min-h-screen" />
        <main className="flex-1 flex items-center justify-center text-red-600">Acceso denegado.</main>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[#eef3f7]">
      <Sidebar role="admin" className="min-h-screen" onSignOut={logout} />

      <main className="flex-1 overflow-y-auto">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-7xl px-6 py-8 lg:px-8">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">Gestión de Empresas</h1>
            <p className="mt-2 text-lg text-slate-500">Administra las empresas registradas y su portafolio de productos.</p>
          </div>
        </header>

        <div className="mx-auto max-w-7xl px-6 py-8 lg:px-8 space-y-8">
          <section className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="rounded-2xl p-4 bg-emerald-100"><Building2 className="h-6 w-6 text-emerald-600" /></div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Total Empresas</p>
                  <p className="mt-1 text-3xl font-bold text-slate-900">{stats.totalCompanies}</p>
                </div>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="rounded-2xl p-4 bg-sky-100"><CheckCircle className="h-6 w-6 text-sky-600" /></div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Empresas Activas</p>
                  <p className="mt-1 text-3xl font-bold text-slate-900">{stats.activeCompanies}</p>
                  <p className="text-sm text-slate-500">{stats.totalCompanies > 0 ? `${Math.round((stats.activeCompanies / stats.totalCompanies) * 100)}% del total` : "0% del total"}</p>
                </div>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="rounded-2xl p-4 bg-amber-100"><DollarSign className="h-6 w-6 text-amber-600" /></div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Valor Portafolio</p>
                  <p className="mt-1 text-3xl font-bold text-slate-900">{formatCOP(stats.totalProductValue)}</p>
                  <p className="text-sm text-slate-500">Incluye repeticiones por cliente</p>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="flex flex-col gap-4 border-b border-slate-100 px-6 py-4 md:flex-row md:items-center md:justify-between">
              <div className="relative w-full max-w-xl">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                  placeholder="Buscar por nombre, NIT o email..."
                  className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
                />
              </div>
            </div>

            {loading ? (
              <div className="px-6 py-16 text-center text-slate-400 text-sm">Cargando empresas...</div>
            ) : error ? (
              <div className="px-6 py-16 text-center text-red-500 text-sm">{error}</div>
            ) : paginated.length === 0 ? (
              <div className="px-6 py-16 text-center text-slate-400 text-sm">No se encontraron empresas.</div>
            ) : (
              <div className="overflow-x-auto">
                <div className="min-w-[900px]">
                  <div className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr] bg-slate-50 px-6 py-4 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
                    <span>Empresa</span>
                    <span>NIT</span>
                    <span>Productos</span>
                    <span>Estado</span>
                    <span>Valor Portafolio</span>
                  </div>
                  {paginated.map((empresa, i) => (
                    <div
                      key={empresa.id}
                      className={`grid grid-cols-[2fr_1fr_1fr_1fr_1fr] items-center px-6 py-4 text-sm ${i !== paginated.length - 1 ? "border-b border-slate-100" : ""}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`flex h-10 w-10 items-center justify-center rounded-lg text-xs font-bold ${getBadgeColor(i)}`}>
                          {getInitials(empresa.name)}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900">{empresa.name}</p>
                          <p className="text-xs text-slate-400">{empresa.email}</p>
                        </div>
                      </div>
                      <span className="font-mono text-sm text-slate-600">{empresa.nit}</span>
                      <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                        {empresa.productCount} {empresa.productCount === 1 ? "producto" : "productos"}
                      </span>
                      <button
                        onClick={() => toggleActive(empresa.id)}
                        className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${empresa.isActive ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600"}`}
                      >
                        {empresa.isActive ? <CheckCircle className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                        {empresa.isActive ? "Activa" : "Inactiva"}
                      </button>
                      <span className="font-semibold text-slate-900">{formatCOP(empresa.productValue)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col gap-3 border-t border-slate-100 px-6 py-4 text-sm text-slate-400 md:flex-row md:items-center md:justify-between">
              <span>Mostrando {paginated.length} de {filtered.length} empresas</span>
              <div className="flex items-center gap-2">
                <button
                  disabled={page === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-slate-500 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Anterior
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => setCurrentPage(p)}
                    className={`h-8 w-8 rounded-lg text-sm font-medium transition ${page === p ? "bg-emerald-500 text-white" : "border border-slate-200 text-slate-500 hover:bg-slate-50"}`}
                  >
                    {p}
                  </button>
                ))}
                <button
                  disabled={page >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-slate-500 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Siguiente
                </button>
              </div>
            </div>
          </section>

          <footer className="py-6 text-center text-sm text-slate-400">
            © 2026 Crédito Libre — Sistema de Gestión Administrativa.
          </footer>
        </div>
      </main>
    </div>
  );
}