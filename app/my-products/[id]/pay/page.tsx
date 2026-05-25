"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/modules/auth/hooks/useAuth";
import { Sidebar } from "@/shared/ui/sideBar";
import { getUserMyProducts, UserProductItem } from "@/modules/products/services/productService";
import { getLoanInstallments, payInstallment, Installment } from "@/modules/loans/services/loanService";

const PAGE_BG = "#F4F7FB";
const SURFACE = "#FFFFFF";
const BORDER = "#E7ECF3";
const TEXT = "#1E293B";
const TEXT_MUTED = "#64748B";
const BRAND = "#0ACF53";
const DANGER = "#EF4444";

const formatCurrency = (n: number) =>
  new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", minimumFractionDigits: 0 }).format(n);

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("es-CO", { day: "2-digit", month: "short", year: "numeric" });

function getNumber(inst: Installment | any): number {
  return inst.number ?? inst.installmentNumber;
}

function getStatus(inst: Installment | any): string {
  return (inst.status ?? "").toLowerCase();
}

function isPaid(inst: Installment | any): boolean {
  const s = getStatus(inst);
  return s === "paid" || s === "partial";
}

function isOverdue(inst: Installment | any): boolean {
  return getStatus(inst) === "overdue";
}

function isPending(inst: Installment | any): boolean {
  return getStatus(inst) === "pending";
}

export default function PayPage() {
  const params = useParams();
  const router = useRouter();
  const { user, isLoading: authLoading, logout } = useAuth();

  const id = params?.id as string;

  const [product, setProduct] = useState<UserProductItem | null>(null);
  const [installments, setInstallments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [payingId, setPayingId] = useState<string | null>(null);
  const [payError, setPayError] = useState<string | null>(null);
  const [paidIds, setPaidIds] = useState<Set<string>>(new Set());

  const loadInstallments = useCallback(async (loanId: string) => {
    const res: any = await getLoanInstallments(loanId);
    const loan = res.data ?? res;
    setInstallments(Array.isArray(loan) ? loan : (loan.installments ?? []));
  }, []);

  const pay = useCallback(async (installmentId: string, amount: number) => {
    setPayingId(installmentId);
    setPayError(null);
    try {
      await payInstallment(installmentId, {
        amount,
        paymentMethod: "PSE",
      });
      setPaidIds((prev) => new Set(prev).add(installmentId));
      if (product?.loanId) await loadInstallments(product.loanId);
    } catch (err) {
      console.error("Error pagando cuota:", err);
      setPayError("Error al procesar el pago. Intenta de nuevo.");
    } finally {
      setPayingId(null);
    }
  }, [product?.loanId, loadInstallments]);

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
        if (found.loanId) await loadInstallments(found.loanId);
      } catch (e) {
        console.error("Error loading payment page:", e);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => { cancelled = true; };
  }, [user, authLoading, id, loadInstallments]);

  if (authLoading) return <Loading message="Cargando..." />;
  if (!user) return <Loading message="No hay sesión activa." />;

  if (loading) return <Shell user={user} logout={logout}><Loading message="Cargando..." /></Shell>;
  if (!product) return <Shell user={user} logout={logout}><NotFound onBack={() => router.push("/my-products")} /></Shell>;

  const pendingList = installments.filter((i) => isPending(i) || isOverdue(i));
  const paidList = installments.filter((i) => isPaid(i));
  const allPaid = pendingList.length === 0;

  return (
    <Shell user={user} logout={logout}>
      <div style={{ maxWidth: 640, margin: "0 auto" }}>
        <button
          type="button"
          onClick={() => router.push(`/my-products/${id}`)}
          style={{
            border: "none", background: "transparent", cursor: "pointer",
            color: TEXT_MUTED, fontWeight: 600, fontSize: "0.9rem",
            display: "flex", alignItems: "center", gap: "0.4rem", padding: 0, marginBottom: "1.5rem",
          }}
        >
          ← Volver al detalle
        </button>

        {/* Product summary */}
        <div style={{
          background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: "20px",
          padding: "1.5rem", marginBottom: "1.5rem",
          display: "flex", alignItems: "center", gap: "1rem",
        }}>
          <div style={{
            width: "48px", height: "48px", borderRadius: "14px",
            background: "#F0FDF4", display: "grid", placeItems: "center", fontSize: "1.4rem", flexShrink: 0,
          }}>
            💳
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 800, color: TEXT, fontSize: "1rem" }}>{product.productName}</div>
            <div style={{ color: TEXT_MUTED, fontSize: "0.82rem" }}>{product.brand}</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: "0.72rem", color: TEXT_MUTED, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>Saldo</div>
            <div style={{ fontWeight: 900, color: BRAND, fontSize: "1.1rem" }}>
              {formatCurrency(product.balance ?? 0)}
            </div>
          </div>
        </div>

        {allPaid ? (
          <div style={{
            background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: "20px",
            padding: "3rem 2rem", textAlign: "center",
          }}>
            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>✅</div>
            <div style={{ fontWeight: 800, fontSize: "1.1rem", color: TEXT, marginBottom: "0.3rem" }}>
              ¡No tienes cuotas pendientes!
            </div>
            <div style={{ color: TEXT_MUTED, fontSize: "0.9rem", marginBottom: "1.5rem" }}>
              Todas las cuotas de este préstamo han sido pagadas.
            </div>
            <button
              type="button"
              onClick={() => router.push("/my-products")}
              style={{
                border: "none", borderRadius: "12px", cursor: "pointer",
                padding: "0.75rem 2rem", fontWeight: 700, fontSize: "0.95rem",
                background: BRAND, color: "#fff",
              }}
            >
              Volver a mis productos
            </button>
          </div>
        ) : (
          <>
            {/* Pending installments */}
            <div style={{
              background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: "20px",
              padding: "1.5rem", boxShadow: "0 4px 16px rgba(15,23,42,0.04)",
            }}>
              <h2 style={{ margin: "0 0 1rem", fontSize: "1.1rem", fontWeight: 800, color: TEXT, display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <span>💰</span> Pagar cuotas
                <span style={{
                  marginLeft: "auto", background: "#FEF3C7", color: "#F59E0B",
                  fontWeight: 800, fontSize: "0.72rem",
                  padding: "0.25rem 0.65rem", borderRadius: "999px",
                }}>
                  {pendingList.length} pendiente{pendingList.length !== 1 ? "s" : ""}
                </span>
              </h2>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                {pendingList.map((inst) => {
                  const overdue = isOverdue(inst);
                  const processing = payingId === inst.id;
                  const justPaid = paidIds.has(inst.id);

                  return (
                    <div key={inst.id} style={{
                      display: "grid", gridTemplateColumns: "auto 1fr auto auto",
                      gap: "0.75rem", alignItems: "center",
                      padding: "1rem 1.2rem",
                      background: justPaid ? "#F0FDF4" : overdue ? "#FEF2F2" : "#FAFAFA",
                      border: `1px solid ${justPaid ? "#BBF7D0" : overdue ? "#FECACA" : BORDER}`,
                      borderRadius: "14px",
                      transition: "all 0.3s",
                    }}>
                      <div style={{
                        width: "36px", height: "36px", borderRadius: "10px",
                        background: justPaid ? "#DCFCE7" : overdue ? "#FEE2E2" : "#F1F5F9",
                        display: "grid", placeItems: "center", fontWeight: 800, fontSize: "0.85rem",
                        color: justPaid ? BRAND : overdue ? DANGER : TEXT_MUTED,
                      }}>
                        {getNumber(inst)}
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, color: TEXT, fontSize: "0.9rem" }}>
                          Cuota {getNumber(inst)}
                          {overdue && <span style={{ color: DANGER, fontSize: "0.75rem", marginLeft: "0.4rem" }}>(Vencida)</span>}
                        </div>
                        <div style={{ fontWeight: 500, color: TEXT_MUTED, fontSize: "0.82rem", marginTop: "0.1rem" }}>
                          Vence: {formatDate(inst.dueDate)}
                        </div>
                      </div>
                      <div style={{ fontWeight: 800, color: TEXT, fontSize: "1rem", textAlign: "right" }}>
                        {formatCurrency(inst.amount)}
                      </div>
                      {justPaid ? (
                        <span style={{
                          fontSize: "0.72rem", fontWeight: 800, color: BRAND,
                          background: "#DCFCE7", padding: "0.3rem 0.75rem", borderRadius: "999px",
                        }}>
                          PAGADO
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={processing}
                          onClick={() => pay(inst.id, inst.amount)}
                          style={{
                            borderRadius: "10px", cursor: processing ? "not-allowed" : "pointer",
                            padding: "0.55rem 1.2rem", fontWeight: 700, fontSize: "0.82rem",
                            background: "#fff", color: overdue ? DANGER : BRAND,
                            border: `2px solid ${overdue ? DANGER : BRAND}`,
                            opacity: processing ? 0.6 : 1,
                            whiteSpace: "nowrap",
                            transition: "all 0.15s",
                          }}
                        >
                          {processing ? "Pagando..." : "Pagar"}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              {payError && (
                <div style={{
                  marginTop: "1rem", padding: "0.75rem 1rem", background: "#FEF2F2",
                  border: "1px solid #FECACA", borderRadius: "12px",
                  color: DANGER, fontWeight: 600, fontSize: "0.85rem",
                }}>
                  {payError}
                </div>
              )}
            </div>

            {/* Paid installments */}
            {paidList.length > 0 && (
              <div style={{
                marginTop: "1.5rem", background: SURFACE, border: `1px solid ${BORDER}`,
                borderRadius: "20px", padding: "1.5rem",
              }}>
                <h3 style={{ margin: "0 0 0.8rem", fontSize: "0.95rem", fontWeight: 800, color: TEXT_MUTED }}>
                  Pagadas ({paidList.length})
                </h3>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                  {paidList.map((inst) => (
                    <div key={inst.id} style={{
                      display: "flex", alignItems: "center", gap: "0.75rem",
                      padding: "0.6rem 1rem", borderRadius: "10px", background: "#F9FAFB",
                    }}>
                      <span style={{ fontWeight: 700, color: BRAND, fontSize: "0.82rem", minWidth: "2rem" }}>
                        #{getNumber(inst)}
                      </span>
                      <span style={{ color: TEXT_MUTED, fontSize: "0.85rem", flex: 1 }}>
                        {formatCurrency(inst.amount)}
                      </span>
                      <span style={{ fontSize: "0.72rem", color: BRAND, background: "#DCFCE7", padding: "0.15rem 0.5rem", borderRadius: "999px", fontWeight: 700 }}>
                        PAGADO
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </Shell>
  );
}

function Shell({ user, logout, children }: { user: any; logout: () => void; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", height: "100vh", width: "100%", overflow: "hidden" }}>
      <Sidebar role={user.role} onSignOut={logout} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", background: PAGE_BG, overflow: "hidden" }}>
        <header style={{
          background: SURFACE, borderBottom: `1px solid ${BORDER}`,
          padding: "1.2rem 1.8rem",
        }}>
          <h1 style={{ margin: 0, fontSize: "1.3rem", fontWeight: 800, color: TEXT }}>Pagar cuotas</h1>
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
      <button type="button" onClick={onBack} style={{
        border: "none", borderRadius: "12px", cursor: "pointer",
        padding: "0.75rem 2rem", fontWeight: 700, fontSize: "0.95rem",
        background: BRAND, color: "#fff",
      }}>
        Volver a mis productos
      </button>
    </div>
  );
}
