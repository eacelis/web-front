"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { useAuth } from "@/modules/auth/hooks/useAuth";
import { useAdminStats, useAdminUsers } from "@/modules/admin/hooks/useAdminStats";
import { Sidebar } from "@/shared/ui/sideBar";
import {
  Search,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  X,
  UserCheck,
  UserX,
  Building2,
  ShieldCheck,
  Users,
} from "lucide-react";

type RoleFilter = "all" | "cliente" | "empresa";

const PAGE_SIZE = 8;

const ROLE_CONFIG: Record<string, { label: string; badge: string; text: string }> = {
  cliente: { label: "Cliente", badge: "bg-blue-100", text: "text-blue-700" },
  empresa: { label: "Empresa", badge: "bg-purple-100", text: "text-purple-700" },
};

const avatarTones = [
  "bg-emerald-100 text-emerald-600",
  "bg-blue-100 text-blue-600",
  "bg-violet-100 text-violet-600",
  "bg-amber-100 text-amber-600",
  "bg-rose-100 text-rose-600",
  "bg-cyan-100 text-cyan-600",
];

const getInitials = (name: string) =>
  name.split(" ").slice(0, 2).map((p) => p[0]?.toUpperCase() ?? "").join("");

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("es-CO", { day: "2-digit", month: "short", year: "numeric" });

const getPagination = (current: number, total: number) => {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  if (current <= 3) return [1, 2, 3, "...", total];
  if (current >= total - 2) return [1, "...", total - 2, total - 1, total];
  return [1, "...", current, "...", total];
};

export default function AdminUsersPage() {
  const { user, logout, isLoading } = useAuth();
  const { stats, loading: statsLoading, refetch: refetchStats } = useAdminStats();
  const { users, total, totalPages, loading: usersLoading, fetchUsers, toggleActive } = useAdminUsers();

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [selected, setSelected] = useState<(typeof users)[0] | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  useEffect(() => {
    fetchUsers(currentPage, PAGE_SIZE, search || undefined, roleFilter);
  }, [currentPage, roleFilter]);

  const handleSearch = useCallback(() => {
    setCurrentPage(1);
    fetchUsers(1, PAGE_SIZE, search || undefined, roleFilter);
  }, [search, roleFilter, fetchUsers]);

  const handleToggleActive = useCallback(
    async (id: string, role: "cliente" | "empresa") => {
      setTogglingId(id);
      try {
        await toggleActive(id, role);
        if (selected?.id === id) {
          setSelected((prev) => (prev ? { ...prev, isActive: !prev.isActive } : prev));
        }
        refetchStats();
      } catch {
      } finally {
        setTogglingId(null);
      }
    },
    [toggleActive, selected, refetchStats]
  );

  const activePage = Math.min(currentPage, totalPages || 1);
  const pagination = useMemo(() => getPagination(activePage, totalPages || 1), [activePage, totalPages]);

  if (isLoading) {
    return (
      <div className="flex h-screen overflow-hidden bg-[#eef3f7]">
        <Sidebar role="admin" className="min-h-screen" />
        <main className="flex-1 flex items-center justify-center text-slate-500">Cargando usuarios...</main>
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="flex h-screen overflow-hidden bg-[#eef3f7]">
        <Sidebar role="admin" className="min-h-screen" />
        <main className="flex-1 flex items-center justify-center text-red-600">Acceso denegado. Solo para administradores.</main>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[#eef3f7]">
      <Sidebar role="admin" className="h-screen" onSignOut={logout} />

      <main className="flex-1 overflow-y-auto">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-7xl px-6 py-8 lg:px-8">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">Gestión de Usuarios</h1>
            <p className="mt-2 text-lg text-slate-500">Consulta, filtra y administra todos los usuarios registrados.</p>
          </div>
        </header>

        <div className="mx-auto max-w-7xl px-6 py-8 lg:px-8 space-y-8">
          <section className="grid gap-5 sm:grid-cols-3">
            <SummaryCard icon={<Users className="h-6 w-6 text-blue-600" />} label="Clientes" value={statsLoading ? "..." : stats?.clients ?? 0} sub={statsLoading ? "" : `${stats?.activeClients ?? 0} activos`} tone="bg-blue-50" />
            <SummaryCard icon={<Building2 className="h-6 w-6 text-purple-600" />} label="Empresas" value={statsLoading ? "..." : stats?.companies ?? 0} sub={statsLoading ? "" : `${stats?.activeCompanies ?? 0} activas`} tone="bg-purple-50" />
            <SummaryCard icon={<ShieldCheck className="h-6 w-6 text-emerald-600" />} label="Activos totales" value={statsLoading ? "..." : (stats?.activeClients ?? 0) + (stats?.activeCompanies ?? 0)} tone="bg-emerald-50" />
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-col gap-4 border-b border-slate-100 px-4 py-4 md:flex-row md:items-center md:justify-between md:px-6">
              <label className="relative w-full max-w-xl">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => { setSearch(e.target.value); }}
                  onKeyDown={(e) => { if (e.key === "Enter") handleSearch(); }}
                  placeholder="Buscar por nombre o correo..."
                  className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
                />
              </label>

              <div className="flex items-center gap-3 self-end md:self-auto">
                <div className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                    <ChevronDown className="h-4 w-4" />
                  </span>
                  <select
                    value={roleFilter}
                    onChange={(e) => { setRoleFilter(e.target.value as RoleFilter); setCurrentPage(1); }}
                    className="appearance-none rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-10 text-sm font-medium text-slate-600 outline-none transition hover:border-slate-300 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
                  >
                    <option value="all">Todos</option>
                    <option value="cliente">Clientes</option>
                    <option value="empresa">Empresas</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <div className="min-w-[860px]">
                <div className="grid grid-cols-[2fr_1.8fr_1fr_1fr_1fr] bg-slate-50 px-6 py-4 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
                  <span>Usuario</span>
                  <span>Correo</span>
                  <span>Rol</span>
                  <span>Estado</span>
                  <span>Acciones</span>
                </div>

                {usersLoading ? (
                  <div className="px-6 py-16 text-center text-slate-400 text-sm">Cargando...</div>
                ) : users.length === 0 ? (
                  <div className="px-6 py-16 text-center text-slate-400 text-sm">No se encontraron usuarios.</div>
                ) : (
                  users.map((u, i) => (
                    <div
                      key={u.id}
                      className={`grid grid-cols-[2fr_1.8fr_1fr_1fr_1fr] items-center px-6 py-4 text-sm ${
                        i !== users.length - 1 ? "border-b border-slate-100" : ""
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold ${avatarTones[i % avatarTones.length]}`}>
                          {getInitials(u.name)}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900">{u.name}</p>
                          <p className="text-xs text-slate-400">{formatDate(u.createdAt)}</p>
                        </div>
                      </div>

                      <span className="truncate text-slate-600">{u.email}</span>

                      <span>
                        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${ROLE_CONFIG[u.role]?.badge ?? "bg-slate-100"} ${ROLE_CONFIG[u.role]?.text ?? "text-slate-700"}`}>
                          {ROLE_CONFIG[u.role]?.label ?? u.role}
                        </span>
                      </span>

                      <span>
                        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${u.isActive ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                          {u.isActive ? "Activo" : "Inactivo"}
                        </span>
                      </span>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setSelected(u)}
                          className="rounded-xl border border-slate-200 p-2.5 text-slate-500 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-700"
                          aria-label={`Ver perfil de ${u.name}`}
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleToggleActive(u.id, u.role)}
                          disabled={togglingId === u.id}
                          className={`rounded-xl p-2.5 text-white transition ${u.isActive ? "bg-amber-400 hover:bg-amber-500" : "bg-emerald-500 hover:bg-emerald-600"} disabled:opacity-50`}
                          aria-label={u.isActive ? `Desactivar ${u.name}` : `Activar ${u.name}`}
                          title={u.isActive ? "Desactivar" : "Activar"}
                        >
                          {togglingId === u.id ? (
                            <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          ) : u.isActive ? (
                            <UserX className="h-4 w-4" />
                          ) : (
                            <UserCheck className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="flex flex-col gap-4 border-t border-slate-100 px-6 py-5 text-sm text-slate-500 md:flex-row md:items-center md:justify-between">
              <p>
                Mostrando <span className="font-semibold text-slate-700">{users.length}</span> de <span className="font-semibold text-slate-700">{total}</span> usuarios
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Página anterior"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>

                {pagination.map((page, idx) =>
                  typeof page === "number" ? (
                    <button
                      key={`${page}-${idx}`}
                      onClick={() => setCurrentPage(page)}
                      className={`min-w-9 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                        page === activePage ? "bg-emerald-500 text-white" : "text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {page}
                    </button>
                  ) : (
                    <span key={`dots-${idx}`} className="px-2 text-slate-400">{page}</span>
                  )
                )}

                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={activePage >= totalPages}
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Página siguiente"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          </section>

          <footer className="py-6 text-center text-sm text-slate-400">
            © 2026 Crédito Libre — Sistema de Gestión Administrativa.
          </footer>
        </div>
      </main>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 px-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-lg font-bold text-emerald-600">
                  {getInitials(selected.name)}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900">{selected.name}</h2>
                  <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${ROLE_CONFIG[selected.role]?.badge ?? "bg-slate-100"} ${ROLE_CONFIG[selected.role]?.text ?? "text-slate-700"}`}>
                    {ROLE_CONFIG[selected.role]?.label ?? selected.role}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                aria-label="Cerrar"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-6 space-y-3 rounded-2xl border border-slate-100 bg-slate-50 p-5">
              <DetailRow label="ID" value={`#${selected.id.slice(0, 8)}...`} />
              <DetailRow label="Correo" value={selected.email} />
              <DetailRow label="Rol" value={ROLE_CONFIG[selected.role]?.label ?? selected.role} />
              {selected.nit && <DetailRow label="NIT" value={selected.nit} />}
              {selected.contactName && <DetailRow label="Contacto" value={selected.contactName} />}
              <DetailRow label="Registro" value={formatDate(selected.createdAt)} />
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-slate-500">Estado</span>
                <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${selected.isActive ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                  {selected.isActive ? "Activo" : "Inactivo"}
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                onClick={() => handleToggleActive(selected.id, selected.role)}
                disabled={togglingId === selected.id}
                className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white transition ${
                  selected.isActive
                    ? "bg-amber-400 hover:bg-amber-500"
                    : "bg-emerald-500 hover:bg-emerald-600"
                } disabled:opacity-50`}
              >
                {togglingId === selected.id ? (
                  <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : selected.isActive ? (
                  <><UserX className="h-4 w-4" /> Desactivar usuario</>
                ) : (
                  <><UserCheck className="h-4 w-4" /> Activar usuario</>
                )}
              </button>
              <button
                onClick={() => setSelected(null)}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryCard({ icon, label, value, sub, tone }: { icon: React.ReactNode; label: string; value: number | string; sub?: string; tone: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center gap-4">
        <div className={`rounded-2xl p-4 ${tone}`}>{icon}</div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">{label}</p>
          <p className="mt-1 text-4xl font-bold tracking-tight text-slate-900">{value}</p>
          {sub && <p className="text-sm text-slate-500">{sub}</p>}
        </div>
      </div>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm font-medium text-slate-500">{label}</span>
      <span className="text-sm font-semibold text-slate-900">{value}</span>
    </div>
  );
}