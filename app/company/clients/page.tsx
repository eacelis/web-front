"use client";

import { useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { useAuth } from "@/modules/auth/hooks/useAuth";
import { useEmpresaClients } from "@/modules/empresa/hooks/useEmpresaClients";
import { Application } from "@/modules/applications/services/applicationService";
import { Sidebar } from "@/shared/ui/sideBar";
import Footer from "@/shared/ui/footer";
import { updateProduct } from "@/modules/admin/services/adminProductService";

type CandidateStatus = "revision" | "aprobado" | "rechazado";
type FilterStatus = "todos" | CandidateStatus;

interface CandidateRow {
  id: string;
  name: string;
  avatar: string | null;
  subtitle: string;
  appliedAt: string;
  score: number;
  status: CandidateStatus;
}

const PAGE_BG = "#F4F7FB";
const SURFACE = "#FFFFFF";
const BORDER = "#E7ECF3";
const TEXT = "#1E293B";
const TEXT_MUTED = "#64748B";
const BRAND = "#0ACF53";

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);

const statusCopy: Record<CandidateStatus, { label: string; bg: string; color: string }> = {
  revision: { label: "REVISION", bg: "#EEF4FF", color: "#2563EB" },
  aprobado: { label: "APROBADO", bg: "#EAFBF0", color: "#0ACF53" },
  rechazado: { label: "RECHAZADO", bg: "#FDECEC", color: "#EF4444" },
};

function backendStatusToCandidateStatus(status: Application["status"]): CandidateStatus {
  const s = String(status).toUpperCase();
  if (s === "APPROVED") return "aprobado";
  if (s === "REJECTED" || s === "CANCELLED") return "rechazado";
  return "revision";
}

function applicationToCandidate(app: Application): CandidateRow {
  // firstName/lastName están cifrados en la BD; usamos email como nombre visible
  const name = app.user?.email
    ? app.user.email
    : `Usuario ${app.userId.slice(0, 6)}`;
  return {
    id: app.id,
    name,
    avatar: null,
    subtitle: `Monto: ${formatCurrency(app.requestedAmount)}`,
    appliedAt: new Date(app.createdAt).toLocaleDateString("es-CO", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }),
    score: 0,
    status: backendStatusToCandidateStatus(app.status),
  };
}

export default function ClientsPage() {
  const { user, userData, isLoading: authLoading, logout } = useAuth();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("todos");
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedOfferId, setSelectedOfferId] = useState<string>("");
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({
    name: "",
    brand: "",
    description: "",
    price: 0,
    isAvailable: true,
    imageUrl: "",
  });

  // Estado para modal de preview de candidato
  const [previewCandidate, setPreviewCandidate] = useState<CandidateRow | null>(null);

  const [actionMessage, setActionMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  const empresaId = user?.id ?? "";
  const { applications, products, isLoading: dataLoading, reload, approve, reject } = useEmpresaClients(empresaId);

  const candidates = useMemo(() => applications.map(applicationToCandidate), [applications]);

  const companyName = userData?.name || user?.name || "Empresa Demo";
  const employees = typeof userData?.employees === "number" ? userData.employees : 50;
  const planLabel = employees >= 50 ? "Plan Corporativo" : "Plan Pyme";

  const availableOffers = useMemo(() => products.filter((p) => p.isActive), [products]);

  const featuredProduct = useMemo(
    () => availableOffers.find((p) => p.id === selectedOfferId) ?? availableOffers[0],
    [availableOffers, selectedOfferId]
  );

  const normalized = query.trim().toLowerCase();
  const visibleCandidates = candidates.filter((c) => {
    const matchesFilter = statusFilter === "todos" || c.status === statusFilter;
    const matchesQuery =
      normalized.length === 0 ||
      `${c.name} ${c.subtitle}`.toLowerCase().includes(normalized);
    return matchesFilter && matchesQuery;
  });

  const exportCandidates = () => {
    const rows = visibleCandidates.map((c) =>
      [c.name, c.subtitle, c.appliedAt, c.score, statusCopy[c.status].label].join(",")
    );
    const csv = ["Nombre,Perfil,Fecha de aplicacion,Score,Estado", ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "candidatos-clientes.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  const handleApprove = async (candidateId: string) => {
    if (!window.confirm("¿Estás seguro de que deseas aprobar esta solicitud?")) return;
    try {
      await approve(candidateId);
      setActionMessage({ text: "Solicitud aprobada exitosamente", type: "success" });
      setTimeout(() => setActionMessage(null), 3000);
    } catch {
      setActionMessage({ text: "Error al aprobar la solicitud", type: "error" });
      setTimeout(() => setActionMessage(null), 3000);
    }
  };

  const handleReject = async (candidateId: string) => {
    if (!window.confirm("¿Estás seguro de que deseas rechazar esta solicitud?")) return;
    try {
      await reject(candidateId);
      setActionMessage({ text: "Solicitud rechazada exitosamente", type: "success" });
      setTimeout(() => setActionMessage(null), 3000);
    } catch {
      setActionMessage({ text: "Error al rechazar la solicitud", type: "error" });
      setTimeout(() => setActionMessage(null), 3000);
    }
  };

  const openPreview = (candidate: CandidateRow) => {
    setPreviewCandidate(candidate);
  };

  const closePreview = () => {
    setPreviewCandidate(null);
  };

  const openEditModal = () => {
    console.log("Botón Configurar Oferta clickeado", featuredProduct);
    if (!featuredProduct) {
      console.warn("No hay featuredProduct seleccionado");
      return;
    }
    setEditForm({
      name: featuredProduct.name,
      brand: featuredProduct.brand,
      description: featuredProduct.description ?? "",
      price: featuredProduct.maxAmount,
      isAvailable: featuredProduct.isActive,
      imageUrl: featuredProduct.imageUrl,
    });
    setEditError(null);
    setIsEditModalOpen(true);
  };

  const closeEditModal = () => {
    setIsEditModalOpen(false);
    setEditError(null);
  };

  const handleEditChange = (field: string, value: string | number | boolean) => {
    setEditForm((prev) => ({ ...prev, [field]: value }));
  };

  const saveEdit = async () => {
    if (!featuredProduct) return;
    setEditLoading(true);
    setEditError(null);
    try {
      await updateProduct(featuredProduct.id, {
        name: editForm.name,
        brand: editForm.brand,
        description: editForm.description,
        price: Number(editForm.price),
        isAvailable: editForm.isAvailable,
        imageUrl: editForm.imageUrl,
      });
      // Recargar productos para reflejar cambios
      await reload();
      closeEditModal();
    } catch (err) {
      setEditError(err instanceof Error ? err.message : "Error al actualizar el producto");
    } finally {
      setEditLoading(false);
    }
  };

  const isLoading = authLoading || dataLoading;

  if (isLoading) return <LoadingState message="Cargando candidatos..." />;
  if (!user) return <LoadingState message="No hay sesión activa. Redirigiendo..." />;
  if (user.role !== "empresa") return <LoadingState message="Esta vista está reservada para empresas." />;

  return (
    <div style={{ display: "flex", height: "100vh", width: "100%", overflow: "hidden" }}>
      <Sidebar role={user.role} onSignOut={logout} />

      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          background: PAGE_BG,
          overflow: "hidden",
        }}
      >
        <header
          style={{
            background: SURFACE,
            borderBottom: `1px solid ${BORDER}`,
            padding: "1.2rem 1.8rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "1rem",
            flexWrap: "wrap",
          }}
        >
          <div style={{ flex: 1, minWidth: "320px", maxWidth: "740px" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.75rem",
                padding: "0.9rem 1rem",
                background: "#F8FAFC",
                border: `1px solid ${BORDER}`,
                borderRadius: "14px",
              }}
            >
              <SearchIcon />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar candidato..."
                style={{
                  width: "100%",
                  border: "none",
                  outline: "none",
                  background: "transparent",
                  color: TEXT,
                  fontSize: "0.98rem",
                }}
              />
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginLeft: "auto" }}>
            <button type="button" style={headerBellButton} aria-label="Notificaciones">
              <BellIcon color={TEXT} />
            </button>
            <div style={{ width: "1px", height: "36px", background: BORDER }} />
            <div style={{ display: "flex", alignItems: "center", gap: "0.9rem" }}>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontWeight: 700, color: TEXT }}>{companyName}</div>
                <div style={{ color: TEXT_MUTED, fontSize: "0.88rem" }}>{planLabel}</div>
              </div>
              <CompanyAvatar name={companyName} />
            </div>
          </div>
        </header>

        {/* Feedback message for approve/reject actions */}
        {actionMessage && (
          <div
            style={{
              padding: "0.85rem 1.8rem",
              background: actionMessage.type === "success" ? "#ECFDF5" : "#FEF2F2",
              borderBottom: `1px solid ${actionMessage.type === "success" ? "#A7F3D0" : "#FECACA"}`,
              color: actionMessage.type === "success" ? "#065F46" : "#991B1B",
              fontWeight: 700,
              fontSize: "0.9rem",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
            }}
          >
            {actionMessage.type === "success" ? "✓" : "⚠"} {actionMessage.text}
          </div>
        )}

        <main style={{ flex: 1, overflowY: "auto" }}>
          <div style={{ padding: "1rem 1.8rem 2.4rem" }}>

            {/* Featured offer panel */}
            {featuredProduct && (
              <section
                style={{
                  background: SURFACE,
                  border: `1px solid ${BORDER}`,
                  borderRadius: "24px",
                  boxShadow: "0 14px 28px rgba(15, 23, 42, 0.04)",
                  padding: "1.35rem 1.4rem",
                  display: "grid",
                  gridTemplateColumns: "auto 1.6fr repeat(3, 0.9fr) auto",
                  gap: "1.2rem",
                  alignItems: "center",
                  marginBottom: "1.6rem",
                }}
              >
                <div
                  style={{
                    width: "58px",
                    height: "58px",
                    borderRadius: "18px",
                    background: "#E7F4EA",
                    display: "grid",
                    placeItems: "center",
                  }}
                >
                  <BuildingIcon />
                </div>

                <div>
                  <h1 style={{ margin: 0, color: TEXT, fontSize: "1.15rem", fontWeight: 800 }}>
                    {featuredProduct.name}
                  </h1>
                  <p
                    style={{
                      margin: "0.3rem 0 0",
                      color: "#94A3B8",
                      fontSize: "0.8rem",
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                    }}
                  >
                    {featuredProduct.company}
                  </p>
                </div>

                <Metric label="Monto máximo" value={formatCurrency(featuredProduct.maxAmount)} />
                <Metric
                  label="Tasa anual"
                  value={`Desde ${featuredProduct.interestRate.toFixed(1)}%`}
                  accent
                />
                <Metric label="Plazo flexible" value={featuredProduct.term} />

                <div style={{ display: "flex", flexDirection: "column", gap: "0.7rem", minWidth: "220px" }}>
                  <select
                    value={featuredProduct.id}
                    onChange={(e) => setSelectedOfferId(e.target.value)}
                    style={offerSelect}
                  >
                    {availableOffers.map((offer) => (
                      <option key={offer.id} value={offer.id}>
                        {offer.name} · {offer.company}
                      </option>
                    ))}
                  </select>
                  <button type="button" style={primaryButton} onClick={openEditModal}>
                    Configurar Oferta
                  </button>
                </div>
              </section>
            )}

            {/* Edit Product Modal */}
            {isEditModalOpen && featuredProduct && (
              <div
                style={{
                  position: "fixed",
                  inset: 0,
                  background: "rgba(15, 23, 42, 0.45)",
                  display: "grid",
                  placeItems: "center",
                  zIndex: 50,
                  padding: "1rem",
                }}
                onClick={closeEditModal}
              >
                <div
                  style={{
                    background: SURFACE,
                    borderRadius: "24px",
                    padding: "2rem",
                    width: "100%",
                    maxWidth: "480px",
                    boxShadow: "0 24px 48px rgba(15, 23, 42, 0.12)",
                  }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.5rem" }}>
                    <h2 style={{ margin: 0, color: TEXT, fontSize: "1.2rem", fontWeight: 800 }}>Editar Oferta</h2>
                    <button
                      type="button"
                      onClick={closeEditModal}
                      style={{
                        border: "none",
                        background: "transparent",
                        cursor: "pointer",
                        fontSize: "1.2rem",
                        color: TEXT_MUTED,
                      }}
                    >
                      ✕
                    </button>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                    <div>
                      <label style={{ display: "block", color: TEXT_MUTED, fontSize: "0.82rem", fontWeight: 700, marginBottom: "0.4rem" }}>
                        Nombre del producto
                      </label>
                      <input
                        type="text"
                        value={editForm.name}
                        onChange={(e) => handleEditChange("name", e.target.value)}
                        style={inputStyle}
                      />
                    </div>

                    <div>
                      <label style={{ display: "block", color: TEXT_MUTED, fontSize: "0.82rem", fontWeight: 700, marginBottom: "0.4rem" }}>
                        Marca
                      </label>
                      <input
                        type="text"
                        value={editForm.brand}
                        onChange={(e) => handleEditChange("brand", e.target.value)}
                        style={inputStyle}
                      />
                    </div>

                    <div>
                      <label style={{ display: "block", color: TEXT_MUTED, fontSize: "0.82rem", fontWeight: 700, marginBottom: "0.4rem" }}>
                        Descripción
                      </label>
                      <textarea
                        value={editForm.description}
                        onChange={(e) => handleEditChange("description", e.target.value)}
                        rows={3}
                        style={{ ...inputStyle, resize: "vertical" }}
                      />
                    </div>

                    <div>
                      <label style={{ display: "block", color: TEXT_MUTED, fontSize: "0.82rem", fontWeight: 700, marginBottom: "0.4rem" }}>
                        Precio (COP)
                      </label>
                      <input
                        type="number"
                        value={editForm.price}
                        onChange={(e) => handleEditChange("price", Number(e.target.value))}
                        style={inputStyle}
                      />
                    </div>

                    <div>
                      <label style={{ display: "block", color: TEXT_MUTED, fontSize: "0.82rem", fontWeight: 700, marginBottom: "0.4rem" }}>
                        URL de imagen
                      </label>
                      <input
                        type="text"
                        value={editForm.imageUrl}
                        onChange={(e) => handleEditChange("imageUrl", e.target.value)}
                        style={inputStyle}
                        placeholder="https://..."
                      />
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                      <input
                        type="checkbox"
                        id="isAvailable"
                        checked={editForm.isAvailable}
                        onChange={(e) => handleEditChange("isAvailable", e.target.checked)}
                        style={{ width: "18px", height: "18px", accentColor: BRAND, cursor: "pointer" }}
                      />
                      <label htmlFor="isAvailable" style={{ color: TEXT, fontSize: "0.95rem", fontWeight: 600, cursor: "pointer" }}>
                        Producto activo
                      </label>
                    </div>

                    {editError && (
                      <div style={{ color: "#EF4444", fontSize: "0.85rem", fontWeight: 600, padding: "0.5rem 0" }}>
                        {editError}
                      </div>
                    )}

                    <div style={{ display: "flex", gap: "0.75rem", marginTop: "0.5rem" }}>
                      <button
                        type="button"
                        onClick={closeEditModal}
                        style={{
                          flex: 1,
                          padding: "0.85rem",
                          borderRadius: "14px",
                          border: `1px solid ${BORDER}`,
                          background: "#F8FAFC",
                          color: TEXT,
                          fontWeight: 700,
                          fontSize: "0.95rem",
                          cursor: "pointer",
                        }}
                      >
                        Cancelar
                      </button>
                      <button
                        type="button"
                        onClick={saveEdit}
                        disabled={editLoading}
                        style={{
                          flex: 1,
                          padding: "0.85rem",
                          borderRadius: "14px",
                          border: "none",
                          background: BRAND,
                          color: "#FFFFFF",
                          fontWeight: 800,
                          fontSize: "0.95rem",
                          cursor: editLoading ? "not-allowed" : "pointer",
                          opacity: editLoading ? 0.7 : 1,
                          boxShadow: "0 14px 26px rgba(10, 207, 83, 0.18)",
                        }}
                      >
                        {editLoading ? "Guardando..." : "Guardar cambios"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Candidate Preview Modal */}
            {previewCandidate && (
              <div
                style={{
                  position: "fixed",
                  inset: 0,
                  background: "rgba(15, 23, 42, 0.45)",
                  display: "grid",
                  placeItems: "center",
                  zIndex: 50,
                  padding: "1rem",
                }}
                onClick={closePreview}
              >
                <div
                  style={{
                    background: SURFACE,
                    borderRadius: "24px",
                    padding: "2rem",
                    width: "100%",
                    maxWidth: "420px",
                    boxShadow: "0 24px 48px rgba(15, 23, 42, 0.12)",
                  }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.5rem" }}>
                    <h2 style={{ margin: 0, color: TEXT, fontSize: "1.2rem", fontWeight: 800 }}>Detalle del candidato</h2>
                    <button
                      type="button"
                      onClick={closePreview}
                      style={{
                        border: "none",
                        background: "transparent",
                        cursor: "pointer",
                        fontSize: "1.2rem",
                        color: TEXT_MUTED,
                      }}
                    >
                      ✕
                    </button>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.5rem" }}>
                    <CandidateAvatar src={previewCandidate.avatar} name={previewCandidate.name} />
                    <div>
                      <div style={{ fontWeight: 800, color: TEXT, fontSize: "1.05rem" }}>{previewCandidate.name}</div>
                      <div style={{ color: TEXT_MUTED, fontSize: "0.85rem" }}>{previewCandidate.subtitle}</div>
                    </div>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "0.8rem" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", padding: "0.6rem 0", borderBottom: `1px solid ${BORDER}` }}>
                      <span style={{ color: TEXT_MUTED, fontSize: "0.85rem" }}>Fecha de aplicación</span>
                      <span style={{ color: TEXT, fontWeight: 700, fontSize: "0.9rem" }}>{previewCandidate.appliedAt}</span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", padding: "0.6rem 0", borderBottom: `1px solid ${BORDER}` }}>
                      <span style={{ color: TEXT_MUTED, fontSize: "0.85rem" }}>Score crediticio</span>
                      <span style={{ color: TEXT, fontWeight: 700, fontSize: "0.9rem" }}>{previewCandidate.score}</span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", padding: "0.6rem 0", borderBottom: `1px solid ${BORDER}` }}>
                      <span style={{ color: TEXT_MUTED, fontSize: "0.85rem" }}>Estado</span>
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          minWidth: "98px",
                          padding: "0.25rem 0.75rem",
                          borderRadius: "999px",
                          background: statusCopy[previewCandidate.status].bg,
                          color: statusCopy[previewCandidate.status].color,
                          fontSize: "0.72rem",
                          fontWeight: 800,
                        }}
                      >
                        {statusCopy[previewCandidate.status].label}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: "0.75rem", marginTop: "1.5rem" }}>
                    <button
                      type="button"
                      onClick={closePreview}
                      style={{
                        flex: 1,
                        padding: "0.85rem",
                        borderRadius: "14px",
                        border: `1px solid ${BORDER}`,
                        background: "#F8FAFC",
                        color: TEXT,
                        fontWeight: 700,
                        fontSize: "0.95rem",
                        cursor: "pointer",
                      }}
                    >
                      Cerrar
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleApprove(previewCandidate.id);
                        closePreview();
                      }}
                      style={{
                        flex: 1,
                        padding: "0.85rem",
                        borderRadius: "14px",
                        border: "none",
                        background: BRAND,
                        color: "#FFFFFF",
                        fontWeight: 800,
                        fontSize: "0.95rem",
                        cursor: "pointer",
                        boxShadow: "0 14px 26px rgba(10, 207, 83, 0.18)",
                      }}
                    >
                      Aprobar
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleReject(previewCandidate.id);
                        closePreview();
                      }}
                      style={{
                        flex: 1,
                        padding: "0.85rem",
                        borderRadius: "14px",
                        border: "none",
                        background: "#EF4444",
                        color: "#FFFFFF",
                        fontWeight: 800,
                        fontSize: "0.95rem",
                        cursor: "pointer",
                      }}
                    >
                      Rechazar
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Candidates table */}
            <section
              style={{
                background: SURFACE,
                border: `1px solid ${BORDER}`,
                borderRadius: "24px",
                boxShadow: "0 14px 28px rgba(15, 23, 42, 0.04)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  padding: "1.4rem 1.4rem 1.2rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "1rem",
                  flexWrap: "wrap",
                }}
              >
                <h2 style={{ margin: 0, color: TEXT, fontSize: "1rem", fontWeight: 800 }}>
                  Candidatos Aplicantes
                </h2>

                <div style={{ display: "flex", alignItems: "center", gap: "0.7rem" }}>
                  <button type="button" style={ghostButton} onClick={exportCandidates}>
                    Exportar CSV
                  </button>
                  <div style={{ position: "relative" }}>
                    <button
                      type="button"
                      style={darkButton}
                      onClick={() => setFilterOpen((prev) => !prev)}
                    >
                      Filtrar
                    </button>
                    {filterOpen && (
                      <div
                        style={{
                          position: "absolute",
                          right: 0,
                          top: "calc(100% + 8px)",
                          background: SURFACE,
                          border: `1px solid ${BORDER}`,
                          borderRadius: "14px",
                          boxShadow: "0 16px 28px rgba(15, 23, 42, 0.08)",
                          padding: "0.4rem",
                          minWidth: "170px",
                          zIndex: 10,
                        }}
                      >
                        {(["todos", "revision", "aprobado", "rechazado"] as FilterStatus[]).map(
                          (option) => (
                            <button
                              key={option}
                              type="button"
                              onClick={() => {
                                setStatusFilter(option);
                                setFilterOpen(false);
                              }}
                              style={{
                                width: "100%",
                                textAlign: "left",
                                border: "none",
                                background: statusFilter === option ? "#F8FAFC" : "transparent",
                                borderRadius: "10px",
                                padding: "0.7rem 0.8rem",
                                color: TEXT,
                                cursor: "pointer",
                                fontWeight: 600,
                              }}
                            >
                              {option === "todos" ? "Todos" : statusCopy[option as CandidateStatus].label}
                            </button>
                          )
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div style={{ borderTop: `1px solid ${BORDER}` }}>
                <div style={tableHeaderRow}>
                  <span>CANDIDATO</span>
                  <span>FECHA DE APLICACIÓN</span>
                  <span>SCORE CREDITICIO</span>
                  <span>ESTADO</span>
                  <span style={{ textAlign: "right" }}>ACCIONES</span>
                </div>

                {visibleCandidates.length === 0 && (
                  <div
                    style={{
                      padding: "2rem 1.4rem",
                      textAlign: "center",
                      color: TEXT_MUTED,
                      borderTop: `1px solid ${BORDER}`,
                    }}
                  >
                    No hay candidatos disponibles.
                  </div>
                )}

                {visibleCandidates.map((candidate) => {
                  const scoreTone =
                    candidate.score >= 700
                      ? BRAND
                      : candidate.score >= 650
                      ? "#F59E0B"
                      : "#F87171";
                  const scoreFill = `${Math.min(100, Math.max(20, candidate.score / 8.5))}%`;

                  return (
                    <div key={candidate.id} style={tableDataRow}>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.9rem" }}>
                        <CandidateAvatar src={candidate.avatar} name={candidate.name} />
                        <div>
                          <div style={{ color: TEXT, fontWeight: 700 }}>{candidate.name}</div>
                          <div style={{ color: TEXT_MUTED, fontSize: "0.88rem" }}>
                            {candidate.subtitle}
                          </div>
                        </div>
                      </div>

                      <div style={{ color: TEXT_MUTED }}>{candidate.appliedAt}</div>

                      <div style={{ display: "flex", alignItems: "center", gap: "0.9rem" }}>
                        <div
                          style={{
                            width: "58px",
                            height: "5px",
                            borderRadius: "999px",
                            background: "#EEF2F7",
                            overflow: "hidden",
                          }}
                        >
                          <div style={{ width: scoreFill, height: "100%", background: scoreTone }} />
                        </div>
                        <span style={{ fontWeight: 800, color: TEXT }}>{candidate.score}</span>
                      </div>

                      <div>
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            minWidth: "98px",
                            padding: "0.35rem 0.75rem",
                            borderRadius: "999px",
                            background: statusCopy[candidate.status].bg,
                            color: statusCopy[candidate.status].color,
                            fontSize: "0.72rem",
                            fontWeight: 800,
                          }}
                        >
                          {statusCopy[candidate.status].label}
                        </span>
                      </div>

                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "flex-end",
                          gap: "0.7rem",
                        }}
                      >
                        <IconActionButton
                          label="Ver detalle"
                          onClick={() => openPreview(candidate)}
                          background="#FFFFFF"
                          border={BORDER}
                          icon={<EyeIcon color="#94A3B8" />}
                        />
                        <IconActionButton
                          label="Aprobar"
                          onClick={() => handleApprove(candidate.id)}
                          background={BRAND}
                          border="transparent"
                          icon={<CheckIcon color="#FFFFFF" />}
                        />
                        <IconActionButton
                          label="Rechazar"
                          onClick={() => handleReject(candidate.id)}
                          background="#EF4444"
                          border="transparent"
                          icon={<CloseIcon color="#FFFFFF" />}
                        />
                      </div>
                    </div>
                  );
                })}

                <div
                  style={{
                    borderTop: `1px solid ${BORDER}`,
                    padding: "0.9rem 1.4rem 1rem",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "1rem",
                    flexWrap: "wrap",
                  }}
                >
                  <span style={{ color: TEXT_MUTED, fontSize: "0.92rem" }}>
                    Mostrando {visibleCandidates.length} de {candidates.length} candidatos
                  </span>

                  <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
                    <PagerButton disabled>Anterior</PagerButton>
                    <PageNumber active>1</PageNumber>
                    <PagerButton disabled>Siguiente</PagerButton>
                  </div>
                </div>
              </div>
            </section>
          </div>

          <div style={{ padding: "0 1.8rem 1.5rem" }}>
            <Footer />
          </div>
        </main>
      </div>
    </div>
  );
}

function Metric({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
  return (
    <div>
      <div
        style={{
          color: "#A1AEC1",
          fontSize: "0.78rem",
          fontWeight: 800,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          marginBottom: "0.45rem",
        }}
      >
        {label}
      </div>
      <div style={{ color: accent ? BRAND : TEXT, fontSize: "1rem", fontWeight: 800 }}>{value}</div>
    </div>
  );
}

function IconActionButton({
  label, onClick, background, border, icon,
}: {
  label: string;
  onClick: () => void;
  background: string;
  border: string;
  icon: ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      style={{
        width: "34px",
        height: "34px",
        borderRadius: "10px",
        border: border === "transparent" ? "none" : `1px solid ${border}`,
        background,
        display: "grid",
        placeItems: "center",
        cursor: "pointer",
      }}
    >
      {icon}
    </button>
  );
}

function PagerButton({ children, disabled }: { children: ReactNode; disabled?: boolean }) {
  return (
    <button
      type="button"
      disabled={disabled}
      style={{
        border: `1px solid ${BORDER}`,
        background: "#FFFFFF",
        color: disabled ? "#B4C0D0" : TEXT,
        borderRadius: "10px",
        padding: "0.55rem 0.85rem",
        fontWeight: 700,
        cursor: disabled ? "not-allowed" : "pointer",
      }}
    >
      {children}
    </button>
  );
}

function PageNumber({ children, active = false }: { children: ReactNode; active?: boolean }) {
  return (
    <button
      type="button"
      style={{
        width: "30px",
        height: "30px",
        borderRadius: "10px",
        border: active ? "none" : `1px solid ${BORDER}`,
        background: active ? BRAND : "#FFFFFF",
        color: active ? "#FFFFFF" : TEXT,
        fontWeight: 800,
      }}
    >
      {children}
    </button>
  );
}

function CandidateAvatar({ src, name }: { src: string | null; name: string }) {
  if (src) {
    return (
      <img
        src={src}
        alt={name}
        style={{ width: "36px", height: "36px", borderRadius: "999px", objectFit: "cover" }}
      />
    );
  }
  return (
    <div
      style={{
        width: "36px",
        height: "36px",
        borderRadius: "999px",
        display: "grid",
        placeItems: "center",
        background: "#DCFCE7",
        color: "#166534",
        fontWeight: 800,
      }}
    >
      {name.charAt(0).toUpperCase()}
    </div>
  );
}

function CompanyAvatar({ name }: { name: string }) {
  return (
    <div
      style={{
        width: "40px",
        height: "40px",
        borderRadius: "999px",
        background: "#111827",
        color: "#FFFFFF",
        border: `2px solid ${BRAND}`,
        display: "grid",
        placeItems: "center",
        fontWeight: 800,
        fontSize: "0.95rem",
      }}
    >
      {name.charAt(0).toUpperCase()}
    </div>
  );
}

function LoadingState({ message }: { message: string }) {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        background: PAGE_BG,
        color: TEXT_MUTED,
      }}
    >
      {message}
    </div>
  );
}

function SearchIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M21 21L16.65 16.65M19 11C19 15.4183 15.4183 19 11 19C6.58172 19 3 15.4183 3 11C3 6.58172 6.58172 3 11 3C15.4183 3 19 6.58172 19 11Z"
        stroke="#94A3B8"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BellIcon({ color }: { color: string }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <g stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15 17H5.5C5.1 17 4.9 16.5 5.2 16.2L6 15.3V10C6 6.7 8.2 4 11.2 4C14.2 4 16.4 6.7 16.4 10V15.3L17.2 16.2C17.5 16.5 17.3 17 16.9 17H15" />
        <path d="M10 20C10.3 20.6 11 21 11.7 21C12.4 21 13.1 20.6 13.4 20" />
      </g>
    </svg>
  );
}

function BellOutlineIcon({ color }: { color: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <g stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15 17H5.5C5.1 17 4.9 16.5 5.2 16.2L6 15.3V10C6 6.7 8.2 4 11.2 4C14.2 4 16.4 6.7 16.4 10V15.3L17.2 16.2C17.5 16.5 17.3 17 16.9 17H15" />
        <path d="M10 20C10.3 20.6 11 21 11.7 21C12.4 21 13.1 20.6 13.4 20" />
      </g>
    </svg>
  );
}

function BuildingIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <g stroke={BRAND} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 21V7L12 4L18 7V21" />
        <path d="M9 10H9.01M12 10H12.01M15 10H15.01M9 14H9.01M12 14H12.01M15 14H15.01M10 21V17H14V21" />
      </g>
    </svg>
  );
}

function EyeIcon({ color }: { color: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <g stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 12C3.8 8.6 7.3 6.5 11 6.5C14.7 6.5 18.2 8.6 20 12C18.2 15.4 14.7 17.5 11 17.5C7.3 17.5 3.8 15.4 2 12Z" />
        <circle cx="11" cy="12" r="2.5" />
      </g>
    </svg>
  );
}

function CheckIcon({ color }: { color: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M6 12.5L10 16L18 8" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CloseIcon({ color }: { color: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M8 8L16 16M16 8L8 16" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const headerBellButton: CSSProperties = {
  width: "44px",
  height: "44px",
  borderRadius: "14px",
  border: `1px solid ${BORDER}`,
  background: "#F8FAFC",
  display: "grid",
  placeItems: "center",
  cursor: "pointer",
};

const primaryButton: CSSProperties = {
  border: "none",
  borderRadius: "14px",
  background: BRAND,
  color: "#FFFFFF",
  padding: "0.95rem 1.25rem",
  fontWeight: 800,
  fontSize: "1rem",
  cursor: "pointer",
  minWidth: "185px",
  boxShadow: "0 14px 26px rgba(10, 207, 83, 0.18)",
};

const offerSelect: CSSProperties = {
  border: `1px solid ${BORDER}`,
  borderRadius: "12px",
  background: "#F8FAFC",
  color: TEXT,
  padding: "0.8rem 0.95rem",
  fontWeight: 600,
  outline: "none",
};

const ghostButton: CSSProperties = {
  border: "none",
  borderRadius: "12px",
  background: "#F8FAFC",
  color: "#475569",
  padding: "0.75rem 1rem",
  fontWeight: 700,
  cursor: "pointer",
};

const darkButton: CSSProperties = {
  border: "none",
  borderRadius: "12px",
  background: "#1F2937",
  color: "#FFFFFF",
  padding: "0.75rem 1rem",
  fontWeight: 700,
  cursor: "pointer",
};

const tableHeaderRow: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "2fr 1.1fr 1fr 1fr 1.1fr",
  gap: "1rem",
  padding: "1rem 1.4rem",
  color: "#A1AEC1",
  fontSize: "0.78rem",
  fontWeight: 800,
  letterSpacing: "0.08em",
  borderTop: `1px solid ${BORDER}`,
};

const tableDataRow: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "2fr 1.1fr 1fr 1fr 1.1fr",
  gap: "1rem",
  padding: "1rem 1.4rem",
  alignItems: "center",
  borderTop: `1px solid ${BORDER}`,
};

const inputStyle: CSSProperties = {
  width: "100%",
  padding: "0.75rem 1rem",
  borderRadius: "12px",
  border: "1px solid #E7ECF3",
  fontSize: "0.95rem",
  color: "#1E293B",
  outline: "none",
};
