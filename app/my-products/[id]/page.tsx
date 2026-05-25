"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/modules/auth/hooks/useAuth";
import { Sidebar } from "@/shared/ui/sideBar";
import { getUserMyProducts, UserProductItem } from "@/modules/products/services/productService";
import { getLoanInstallments } from "@/modules/loans/services/loanService";

const PAGE_BG = "#F4F7FB";
const SURFACE = "#FFFFFF";
const BORDER = "#E7ECF3";
const TEXT = "#1E293B";
const TEXT_MUTED = "#64748B";
const BRAND = "#0ACF53";
const DANGER = "#EF4444";
const WARNING = "#F59E0B";

const formatCurrency = (n: number) =>
  new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", minimumFractionDigits: 0 }).format(n);

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("es-CO", { day: "2-digit", month: "short", year: "numeric" });

const STATUS_LABEL: Record<string, { label: string; bg: string; color: string }> = {
  activo:    { label: "ACTIVO",    bg: "#EAFBF0", color: "#0ACF53" },
  pendiente: { label: "PENDIENTE", bg: "#EEF4FF", color: "#2563EB" },
  rechazado: { label: "RECHAZADO", bg: "#FDECEC", color: "#EF4444" },
};

const TYPE_ICON: Record<string, string> = {
  prestamo: "💳",
  tarjeta:  "🪙",
  ahorro:   "🏦",
};

function toStatusType(status: string): string {
  if (status === "activo") return "prestamo";
  if (status === "pendiente") return "tarjeta";
  return "ahorro";
}

export default function MyProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user, isLoading: authLoading, logout } = useAuth();

  const id = params?.id as string;

  const [product, setProduct] = useState<UserProductItem | null>(null);
  const [installments, setInstallments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || authLoading) return;
    const uid = user.id;
    let cancelled = false;

    async function load() {
      setLoading(true);
      try {
        const data = await getUserMyProducts(uid);
        const found = data.products.find((p) => p.id === id);
        if (cancelled) return;
        if (!found) {
          setProduct(null);
          return;
        }
        setProduct(found);

        if (found.loanId) {
          const res: any = await getLoanInstallments(found.loanId);
          const loan = res.data ?? res;
          const insts = Array.isArray(loan) ? loan : (loan.installments ?? []);
          if (!cancelled) setInstallments(insts);
        }
      } catch (e) {
        console.error("Error loading product detail:", e);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => { cancelled = true; };
  }, [user, authLoading, id]);

  if (authLoading) return <Loading message="Cargando..." />;
  if (!user) return <Loading message="No hay sesión activa." />;

  if (loading) return <PageShell user={user} logout={logout}><Loading message="Cargando producto..." /></PageShell>;
  if (!product) return <PageShell user={user} logout={logout}><NotFound onBack={() => router.push("/my-products")} /></PageShell>;

  const statusInfo = STATUS_LABEL[product.status] ?? { label: product.status, bg: "#F1F5F9", color: TEXT_MUTED };
  const icon = TYPE_ICON[toStatusType(product.status)] ?? "📄";
  const isPaid = product.balance === 0;
  const pendingInst = installments.filter((i) => i.status === "pending" || i.status === "overdue");
  const goToPay = () => router.push(`/my-products/${product.id}/pay`);

  return (
    <PageShell user={user} logout={logout}>
      <div style={{ maxWidth: 860, margin: "0 auto" }}>
        {/* Back link */}
        <button
          type="button"
          onClick={() => router.push("/my-products")}
          style={{
            border: "none", background: "transparent", cursor: "pointer",
            color: TEXT_MUTED, fontWeight: 600, fontSize: "0.9rem",
            display: "flex", alignItems: "center", gap: "0.4rem", padding: 0, marginBottom: "1.5rem",
          }}
        >
          ← Volver a mis productos
        </button>

        {/* Product header card */}
        <div style={{
          background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: "20px",
          padding: "2rem", boxShadow: "0 4px 16px rgba(15,23,42,0.04)",
        }}>
          <div style={{ display: "grid", gridTemplateColumns: "auto 1fr auto", gap: "1.5rem", alignItems: "center" }}>
            <div style={{
              width: "60px", height: "60px", borderRadius: "16px",
              background: "#F0FDF4", display: "grid", placeItems: "center", fontSize: "1.8rem",
            }}>
              {isPaid ? "✅" : icon}
            </div>
            <div>
              <h1 style={{ margin: 0, fontSize: "1.3rem", fontWeight: 800, color: TEXT }}>{product.productName}</h1>
              <p style={{ margin: "0.2rem 0 0", color: TEXT_MUTED, fontSize: "0.9rem" }}>{product.brand}</p>
              <div style={{ marginTop: "0.6rem" }}>
                <span style={{
                  display: "inline-flex", alignItems: "center", padding: "0.3rem 0.75rem",
                  borderRadius: "999px", fontSize: "0.75rem", fontWeight: 800,
                  background: statusInfo.bg, color: statusInfo.color,
                }}>
                  {isPaid ? "PAGADO" : statusInfo.label}
                </span>
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: "0.75rem", color: TEXT_MUTED, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                {product.approvedAmount ? "Monto aprobado" : "Monto máximo"}
              </div>
              <div style={{ fontWeight: 900, fontSize: "1.4rem", color: TEXT, marginTop: "0.2rem" }}>
                {formatCurrency(product.approvedAmount ?? product.price)}
              </div>
            </div>
          </div>

          {/* Extra info row */}
          <div style={{
            marginTop: "1.5rem", paddingTop: "1.5rem", borderTop: `1px solid ${BORDER}`,
            display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "1rem",
          }}>
            <div>
              <div style={{ fontSize: "0.72rem", fontWeight: 700, color: TEXT_MUTED, textTransform: "uppercase", letterSpacing: "0.06em" }}>Solicitado el</div>
              <div style={{ fontWeight: 700, fontSize: "0.95rem", color: TEXT, marginTop: "0.25rem" }}>{formatDate(product.appliedAt)}</div>
            </div>
            {product.approvedAmount && (
              <div>
                <div style={{ fontSize: "0.72rem", fontWeight: 700, color: TEXT_MUTED, textTransform: "uppercase", letterSpacing: "0.06em" }}>Crédito aprobado</div>
                <div style={{ fontWeight: 700, fontSize: "0.95rem", color: BRAND, marginTop: "0.25rem" }}>{formatCurrency(product.approvedAmount)}</div>
              </div>
            )}
            <div>
              <div style={{ fontSize: "0.72rem", fontWeight: 700, color: TEXT_MUTED, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                {product.balance !== undefined ? "Saldo pendiente" : "Estado"}
              </div>
              <div style={{ fontWeight: 700, fontSize: "0.95rem", color: isPaid ? BRAND : TEXT, marginTop: "0.25rem" }}>
                {isPaid ? "¡No debe nada!" : product.balance !== undefined ? formatCurrency(product.balance) : statusInfo.label}
              </div>
            </div>
          </div>
        </div>

        {/* Installments summary */}
        {product.loanId && installments.length > 0 && (
          <div style={{
            marginTop: "1.5rem", background: SURFACE, border: `1px solid ${BORDER}`,
            borderRadius: "20px", padding: "2rem", boxShadow: "0 4px 16px rgba(15,23,42,0.04)",
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.2rem" }}>
              <h2 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 800, color: TEXT }}>
                📋 Cuotas del préstamo
              </h2>
              {pendingInst.length > 0 && (
                <span style={{
                  background: "#FEF3C7", color: WARNING,
                  fontWeight: 800, fontSize: "0.75rem",
                  padding: "0.3rem 0.75rem", borderRadius: "999px",
                }}>
                  {pendingInst.length} pendiente{pendingInst.length !== 1 ? "s" : ""}
                </span>
              )}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
              {installments.map((inst) => {
                const s = String(inst.status).toLowerCase();
                const isOverdue = s === "overdue";
                const isPaidInst = s === "paid" || s === "partial";

                return (
                  <div key={inst.id} style={{
                    display: "grid", gridTemplateColumns: "auto 1fr auto",
                    gap: "1rem", alignItems: "center",
                    padding: "1rem 1.2rem",
                    background: isOverdue ? "#FEF2F2" : isPaidInst ? "#F0FDF4" : "#FAFAFA",
                    border: `1px solid ${isOverdue ? "#FECACA" : isPaidInst ? "#BBF7D0" : BORDER}`,
                    borderRadius: "14px",
                  }}>
                    <div style={{
                      width: "36px", height: "36px", borderRadius: "10px",
                      background: isPaidInst ? "#DCFCE7" : isOverdue ? "#FEE2E2" : "#F1F5F9",
                      display: "grid", placeItems: "center", fontWeight: 800, fontSize: "0.85rem",
                      color: isPaidInst ? BRAND : isOverdue ? DANGER : TEXT_MUTED,
                    }}>
                      {inst.number ?? inst.installmentNumber}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, color: TEXT, fontSize: "0.95rem" }}>Cuota {inst.number ?? inst.installmentNumber}</div>
                      <div style={{ fontWeight: 600, color: TEXT_MUTED, fontSize: "0.85rem", marginTop: "0.15rem" }}>
                        Vence: {formatDate(inst.dueDate)}
                        {inst.paidAt && <span style={{ color: BRAND, marginLeft: "0.5rem" }}>Pagado: {formatDate(inst.paidAt)}</span>}
                      </div>
                    </div>
                    <div style={{ fontWeight: 800, color: TEXT, fontSize: "1rem", textAlign: "right" }}>
                      {formatCurrency(inst.amount)}
                    </div>
                  </div>
                );
              })}
            </div>

            {pendingInst.length > 0 && (
              <button
                type="button"
                onClick={goToPay}
                style={{
                  marginTop: "1rem", width: "100%", border: "none", borderRadius: "14px",
                  padding: "0.85rem", fontWeight: 800, fontSize: "1rem",
                  background: BRAND, color: "#fff", cursor: "pointer",
                  boxShadow: `0 4px 14px ${BRAND}40`,
                }}
              >
                {pendingInst.length === 1
                  ? "Ir a pagar esta cuota"
                  : `Ir a pagar (${pendingInst.length} cuotas)`}
              </button>
            )}
          </div>
        )}

        {/* No loan section */}
        {!product.loanId && !isPaid && (
          <div style={{
            marginTop: "1.5rem", background: SURFACE, border: `1px dashed ${BORDER}`,
            borderRadius: "20px", padding: "2.5rem 2rem", textAlign: "center", color: TEXT_MUTED,
          }}>
            <div style={{ fontSize: "2rem", marginBottom: "0.8rem" }}>⏳</div>
            <div style={{ fontWeight: 700, fontSize: "1rem", color: TEXT, marginBottom: "0.3rem" }}>
              Solicitud en proceso
            </div>
            <div style={{ fontSize: "0.9rem", maxWidth: 400, margin: "0 auto" }}>
              Tu solicitud está siendo evaluada. Te notificaremos cuando haya una respuesta.
            </div>
          </div>
        )}
      </div>
    </PageShell>
  );
}

function PageShell({ user, logout, children }: { user: any; logout: () => void; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", height: "100vh", width: "100%", overflow: "hidden" }}>
      <Sidebar role={user.role} onSignOut={logout} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", background: PAGE_BG, overflow: "hidden" }}>
        <header style={{
          background: SURFACE, borderBottom: `1px solid ${BORDER}`,
          padding: "1.2rem 1.8rem",
        }}>
          <h1 style={{ margin: 0, fontSize: "1.3rem", fontWeight: 800, color: TEXT }}>Detalle del producto</h1>
        </header>
        <main style={{ flex: 1, overflowY: "auto", padding: "1.8rem" }}>
          {children}
        </main>
      </div>
    </div>
  );
}

function Loading({ message }: { message: string }) {
  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: PAGE_BG, color: TEXT_MUTED }}>
      {message}
    </div>
  );
}

function NotFound({ onBack }: { onBack: () => void }) {
  return (
    <div style={{
      background: SURFACE, border: `1px dashed ${BORDER}`, borderRadius: "20px",
      padding: "3.5rem 2rem", textAlign: "center", color: TEXT_MUTED,
    }}>
      <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>🔍</div>
      <div style={{ fontWeight: 700, fontSize: "1rem", color: TEXT, marginBottom: "0.5rem" }}>
        Producto no encontrado
      </div>
      <div style={{ fontSize: "0.9rem", marginBottom: "1.5rem" }}>
        El producto que buscas no existe o fue eliminado.
      </div>
      <button
        type="button"
        onClick={onBack}
        style={{
          border: "none", borderRadius: "12px", cursor: "pointer",
          padding: "0.75rem 2rem", fontWeight: 700, fontSize: "0.95rem",
          background: BRAND, color: "#fff",
        }}
      >
        Volver a mis productos
      </button>
    </div>
  );
}
