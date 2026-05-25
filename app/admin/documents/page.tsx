"use client";

import { useMemo, useState } from "react";
import { useAuth } from "@/modules/auth/hooks/useAuth";
import { Sidebar } from "@/shared/ui/sideBar";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  FileCheck2,
  FileClock,
  Search,
  ShieldAlert,
  X,
} from "lucide-react";

type DocumentStatus = "Pendiente" | "Aprobado" | "Rechazado";
type StatusFilter = "all" | DocumentStatus;

interface AdminDocument {
  id: string;
  userName: string;
  userEmail: string;
  documentType: string;
  uploadedAt: string;
  status: DocumentStatus;
  reviewedToday: boolean;
}

const PAGE_SIZE = 4;

const featuredDocuments: AdminDocument[] = [
  {
    id: "DOC-001",
    userName: "Juan Perez",
    userEmail: "juan.perez@email.com",
    documentType: "INE",
    uploadedAt: "25 Oct 2023",
    status: "Pendiente",
    reviewedToday: false,
  },
  {
    id: "DOC-002",
    userName: "Maria Garcia",
    userEmail: "maria.garcia@email.com",
    documentType: "Comprobante de Domicilio",
    uploadedAt: "24 Oct 2023",
    status: "Aprobado",
    reviewedToday: true,
  },
  {
    id: "DOC-003",
    userName: "Carlos Ruiz",
    userEmail: "carlos.ruiz@email.com",
    documentType: "Estado de Cuenta",
    uploadedAt: "23 Oct 2023",
    status: "Rechazado",
    reviewedToday: true,
  },
  {
    id: "DOC-004",
    userName: "Ana Lopez",
    userEmail: "ana.lopez@email.com",
    documentType: "Comprobante de Ingresos",
    uploadedAt: "22 Oct 2023",
    status: "Pendiente",
    reviewedToday: false,
  },
];

const userPool = [
  { name: "Juana Perez", email: "juana.perez@email.com" },
  { name: "Carlos Mendoza", email: "carlos.mendoza@email.com" },
  { name: "Maria Rodriguez", email: "maria.rodriguez@email.com" },
  { name: "Laura Torres", email: "laura.torres@email.com" },
  { name: "David Gomez", email: "david.gomez@email.com" },
  { name: "Sofia Herrera", email: "sofia.herrera@email.com" },
  { name: "Andres Castillo", email: "andres.castillo@email.com" },
  { name: "Valentina Rojas", email: "valentina.rojas@email.com" },
];

const documentTypes = [
  "Extracto Bancario",
  "Comprobante de Domicilio",
  "Estado de Cuenta",
  "Comprobante de Ingresos",
  "Declaracion de Renta",
  "Recibo de Nomina",
  "Certificacion Laboral",
  "Historial Crediticio",
];

const datePool = [
  "21 Oct 2023",
  "20 Oct 2023",
  "19 Oct 2023",
  "18 Oct 2023",
  "17 Oct 2023",
  "16 Oct 2023",
  "15 Oct 2023",
  "14 Oct 2023",
  "13 Oct 2023",
  "12 Oct 2023",
  "11 Oct 2023",
  "10 Oct 2023",
];

const statusOrder: Array<{ status: DocumentStatus; total: number; reviewedToday: number }> = [
  { status: "Pendiente", total: 18, reviewedToday: 0 },
  { status: "Aprobado", total: 83, reviewedToday: 42 },
  { status: "Rechazado", total: 23, reviewedToday: 5 },
];

const avatarTones = [
  "bg-emerald-100 text-emerald-600",
  "bg-blue-100 text-blue-600",
  "bg-violet-100 text-violet-600",
  "bg-amber-100 text-amber-600",
  "bg-rose-100 text-rose-600",
  "bg-cyan-100 text-cyan-600",
];

const buildDocuments = (): AdminDocument[] => {
  const documents = [...featuredDocuments];
  const statusUsage = {
    Pendiente: featuredDocuments.filter((item) => item.status === "Pendiente").length,
    Aprobado: featuredDocuments.filter((item) => item.status === "Aprobado").length,
    Rechazado: featuredDocuments.filter((item) => item.status === "Rechazado").length,
  };
  const reviewedTodayUsage = {
    Aprobado: featuredDocuments.filter(
      (item) => item.status === "Aprobado" && item.reviewedToday
    ).length,
    Rechazado: featuredDocuments.filter(
      (item) => item.status === "Rechazado" && item.reviewedToday
    ).length,
  };

  for (let index = documents.length; index < 124; index += 1) {
    const statusRule = statusOrder.find(
      (rule) => statusUsage[rule.status] < rule.total
    );

    if (!statusRule) {
      break;
    }

    statusUsage[statusRule.status] += 1;

    const user = userPool[index % userPool.length];
    const reviewedToday =
      statusRule.status !== "Pendiente" &&
      reviewedTodayUsage[statusRule.status] < statusRule.reviewedToday;

    if (statusRule.status !== "Pendiente" && reviewedToday) {
      reviewedTodayUsage[statusRule.status] += 1;
    }

    documents.push({
      id: `DOC-${String(index + 1).padStart(3, "0")}`,
      userName: user.name,
      userEmail: user.email,
      documentType: documentTypes[index % documentTypes.length],
      uploadedAt: datePool[index % datePool.length],
      status: statusRule.status,
      reviewedToday,
    });
  }

  return documents;
};

const INITIAL_DOCUMENTS = buildDocuments();

const getInitials = (name: string) =>
  name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

const getStatusClasses = (status: DocumentStatus) => {
  if (status === "Aprobado") {
    return "bg-emerald-100 text-emerald-700";
  }

  if (status === "Rechazado") {
    return "bg-rose-100 text-rose-700";
  }

  return "bg-amber-100 text-amber-700";
};

const getPagination = (currentPage: number, totalPages: number) => {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  if (currentPage <= 3) {
    return [1, 2, 3, "...", totalPages];
  }

  if (currentPage >= totalPages - 2) {
    return [1, "...", totalPages - 2, totalPages - 1, totalPages];
  }

  return [1, "...", currentPage, "...", totalPages];
};

export default function AdminDocumentsPage() {
  const { user, logout, isLoading } = useAuth();
  const [documents, setDocuments] = useState<AdminDocument[]>(INITIAL_DOCUMENTS);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedDocument, setSelectedDocument] = useState<AdminDocument | null>(null);

  const filteredDocuments = useMemo(() => {
    const term = search.trim().toLowerCase();

    return documents.filter((item) => {
      const matchesSearch =
        item.userName.toLowerCase().includes(term) ||
        item.userEmail.toLowerCase().includes(term) ||
        item.documentType.toLowerCase().includes(term);

      const matchesStatus =
        statusFilter === "all" ? true : item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [documents, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredDocuments.length / PAGE_SIZE));
  const activePage = Math.min(currentPage, totalPages);

  const paginatedDocuments = useMemo(
    () =>
      filteredDocuments.slice(
        (activePage - 1) * PAGE_SIZE,
        activePage * PAGE_SIZE
      ),
    [activePage, filteredDocuments]
  );

  const stats = useMemo(
    () => ({
      pending: documents.filter((item) => item.status === "Pendiente").length,
      approvedToday: documents.filter(
        (item) => item.status === "Aprobado" && item.reviewedToday
      ).length,
      rejectedToday: documents.filter(
        (item) => item.status === "Rechazado" && item.reviewedToday
      ).length,
    }),
    [documents]
  );

  const pagination = useMemo(
    () => getPagination(activePage, totalPages),
    [activePage, totalPages]
  );

  const handleStatusChange = (id: string, nextStatus: DocumentStatus) => {
    setDocuments((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: nextStatus,
              reviewedToday: nextStatus !== "Pendiente",
            }
          : item
      )
    );

    setSelectedDocument((prev) =>
      prev && prev.id === id
        ? { ...prev, status: nextStatus, reviewedToday: nextStatus !== "Pendiente" }
        : prev
    );
  };

  const handleExport = () => {
    const header = ["Usuario", "Email", "Tipo", "Fecha", "Estado"];
    const rows = filteredDocuments.map((item) => [
      item.userName,
      item.userEmail,
      item.documentType,
      item.uploadedAt,
      item.status,
    ]);

    const csv = [header, ...rows]
      .map((row) => row.map((value) => `"${value.replace(/"/g, '""')}"`).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = window.document.createElement("a");

    link.href = url;
    link.download = "admin-documents.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <div className="flex h-screen overflow-hidden bg-[#eef3f7]">
        <Sidebar role="admin" className="min-h-screen" />
        <main className="flex-1 px-6 py-6 flex items-center justify-center bg-[#eef3f7] text-slate-600">
          Cargando documentos...
        </main>
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="flex h-screen overflow-hidden bg-[#eef3f7]">
        <Sidebar role="admin" className="min-h-screen" />
        <main className="flex-1 px-6 py-6 flex items-center justify-center bg-[#eef3f7] text-red-600">
          Acceso denegado. Solo para administradores.
        </main>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[#eef3f7]">
      <Sidebar role="admin" className="h-screen" onSignOut={logout} />

      <main className="flex-1 overflow-y-auto">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-7xl px-6 py-8 lg:px-8">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Gestion de Documentos
            </h1>
            <p className="mt-2 text-lg text-slate-500">
              Revisa y valida los documentos subidos por los usuarios.
            </p>
          </div>
        </header>

        <div className="mx-auto max-w-7xl px-6 py-8 lg:px-8">
          <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-col gap-4 border-b border-slate-100 px-4 py-4 md:flex-row md:items-center md:justify-between md:px-6">
              <label className="relative w-full max-w-xl">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Buscar usuario o documento..."
                  className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
                />
              </label>

              <div className="flex items-center gap-3 self-end md:self-auto">
                <div className="relative">
                  <FilterLabel />
                  <select
                    value={statusFilter}
                    onChange={(event) => {
                      setStatusFilter(event.target.value as StatusFilter);
                      setCurrentPage(1);
                    }}
                    className="appearance-none rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-10 text-sm font-medium text-slate-600 outline-none transition hover:border-slate-300 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
                  >
                    <option value="all">Todos</option>
                    <option value="Pendiente">Pendientes</option>
                    <option value="Aprobado">Aprobados</option>
                    <option value="Rechazado">Rechazados</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                </div>

                <button
                  onClick={handleExport}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0ef03a] px-4 py-3 text-sm font-semibold text-slate-900 shadow-sm transition hover:bg-[#0bdb34]"
                >
                  <Download className="h-4 w-4" />
                  Exportar
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <div className="min-w-[900px]">
                <div className="grid grid-cols-[1.6fr_1.4fr_1fr_1fr_1fr] bg-slate-50 px-6 py-4 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
                  <span>Usuario</span>
                  <span>Tipo de documento</span>
                  <span>Fecha de carga</span>
                  <span>Estado</span>
                  <span>Acciones</span>
                </div>

                {paginatedDocuments.map((item, index) => (
                  <div
                    key={item.id}
                    className={`grid grid-cols-[1.6fr_1.4fr_1fr_1fr_1fr] items-center px-6 py-4 text-sm ${
                      index !== paginatedDocuments.length - 1
                        ? "border-b border-slate-100"
                        : ""
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold ${
                          avatarTones[index % avatarTones.length]
                        }`}
                      >
                        {getInitials(item.userName)}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900">
                          {item.userName}
                        </p>
                        <p className="text-xs text-slate-500">{item.userEmail}</p>
                      </div>
                    </div>

                    <span className="text-slate-600">{item.documentType}</span>
                    <span className="text-slate-500">{item.uploadedAt}</span>
                    <span>
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusClasses(
                          item.status
                        )}`}
                      >
                        {item.status}
                      </span>
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setSelectedDocument(item)}
                        className="rounded-xl border border-slate-200 p-3 text-slate-500 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-700"
                        aria-label={`Ver ${item.documentType} de ${item.userName}`}
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleStatusChange(item.id, "Aprobado")}
                        disabled={item.status === "Aprobado"}
                        className="rounded-xl bg-emerald-500 p-3 text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-white"
                        aria-label={`Aprobar ${item.documentType} de ${item.userName}`}
                      >
                        <Check className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleStatusChange(item.id, "Rechazado")}
                        disabled={item.status === "Rechazado"}
                        className="rounded-xl bg-rose-500 p-3 text-white transition hover:bg-rose-600 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-white"
                        aria-label={`Rechazar ${item.documentType} de ${item.userName}`}
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-4 border-t border-slate-100 px-6 py-5 text-sm text-slate-500 md:flex-row md:items-center md:justify-between">
              <p>
                Mostrando{" "}
                <span className="font-semibold text-slate-700">
                  {paginatedDocuments.length}
                </span>{" "}
                de{" "}
                <span className="font-semibold text-slate-700">
                  {filteredDocuments.length}
                </span>{" "}
                documentos
              </p>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Pagina anterior"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>

                {pagination.map((page, index) =>
                  typeof page === "number" ? (
                    <button
                      key={`${page}-${index}`}
                        onClick={() => setCurrentPage(page)}
                        className={`min-w-9 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                        page === activePage
                          ? "bg-emerald-500 text-white"
                          : "text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {page}
                    </button>
                  ) : (
                    <span
                      key={`${page}-${index}`}
                      className="px-2 text-slate-400"
                    >
                      {page}
                    </span>
                  )
                )}

                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                  }
                  disabled={activePage === totalPages}
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Pagina siguiente"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          </section>

          <section className="mt-8 grid gap-5 md:grid-cols-3">
            <SummaryCard
              icon={<FileClock className="h-6 w-6 text-amber-600" />}
              label="Pendientes"
              value={stats.pending}
              tone="bg-amber-50"
            />
            <SummaryCard
              icon={<FileCheck2 className="h-6 w-6 text-emerald-600" />}
              label="Aprobados hoy"
              value={stats.approvedToday}
              tone="bg-emerald-50"
            />
            <SummaryCard
              icon={<ShieldAlert className="h-6 w-6 text-rose-600" />}
              label="Rechazados hoy"
              value={stats.rejectedToday}
              tone="bg-rose-50"
            />
          </section>

          <footer className="py-10 text-center text-sm text-slate-400">
            © 2026 Credito Libre - Sistema de Gestion Administrativa.
          </footer>
        </div>
      </main>

      {selectedDocument && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 px-4">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Vista previa
                </p>
                <h2 className="mt-2 text-2xl font-bold text-slate-900">
                  {selectedDocument.documentType}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Documento enviado por {selectedDocument.userName}
                </p>
              </div>

              <button
                onClick={() => setSelectedDocument(null)}
                className="rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                aria-label="Cerrar vista previa"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-6 space-y-4 rounded-2xl border border-slate-100 bg-slate-50 p-5">
              <DetailRow label="Usuario" value={selectedDocument.userName} />
              <DetailRow label="Correo" value={selectedDocument.userEmail} />
              <DetailRow label="Fecha de carga" value={selectedDocument.uploadedAt} />
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-slate-500">Estado actual</span>
                <span
                  className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusClasses(
                    selectedDocument.status
                  )}`}
                >
                  {selectedDocument.status}
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                onClick={() => handleStatusChange(selectedDocument.id, "Aprobado")}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-600"
              >
                <Check className="h-4 w-4" />
                Aprobar documento
              </button>
              <button
                onClick={() => handleStatusChange(selectedDocument.id, "Rechazado")}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-rose-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-rose-600"
              >
                <X className="h-4 w-4" />
                Rechazar documento
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function FilterLabel() {
  return (
    <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 6h18" />
        <path d="M7 12h10" />
        <path d="M10 18h4" />
      </svg>
    </span>
  );
}

function SummaryCard({
  icon,
  label,
  value,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  tone: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center gap-4">
        <div className={`rounded-2xl p-4 ${tone}`}>{icon}</div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
            {label}
          </p>
          <p className="mt-1 text-4xl font-bold tracking-tight text-slate-900">
            {String(value).padStart(2, "0")}
          </p>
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
