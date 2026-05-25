"use client";

import { useAuth } from "@/modules/auth/hooks/useAuth";
import { Sidebar } from "@/shared/ui/sideBar";
import { useMyProducts, MyProduct, TabFilter, ProductStatus } from "@/modules/products/hooks/useMyProducts";
import { useRouter } from "next/navigation";

const PAGE_BG = "#F4F7FB";
const SURFACE = "#FFFFFF";
const BORDER = "#E7ECF3";
const TEXT = "#1E293B";
const TEXT_MUTED = "#64748B";
const BRAND = "#0ACF53";

const formatCurrency = (n: number) =>
  new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", minimumFractionDigits: 0 }).format(n);

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("es-CO", { day: "2-digit", month: "short", year: "numeric" });

const STATUS_CONFIG: Record<ProductStatus, { label: string; bg: string; color: string }> = {
  activo:    { label: "ACTIVO",    bg: "#EAFBF0", color: "#0ACF53" },
  pendiente: { label: "PENDIENTE", bg: "#EEF4FF", color: "#2563EB" },
  rechazado: { label: "RECHAZADO", bg: "#FDECEC", color: "#EF4444" },
};

const TYPE_ICON: Record<string, string> = {
  prestamo: "💳",
  tarjeta:  "🪙",
  ahorro:   "🏦",
};

const TABS: { id: TabFilter; label: string }[] = [
  { id: "todos",    label: "Todos" },
  { id: "prestamo", label: "Préstamos" },
  { id: "tarjeta",  label: "Tarjetas" },
  { id: "ahorro",   label: "Ahorros" },
];

export default function MyProductsPage() {
  const { user, userData, isLoading: authLoading, logout } = useAuth();
  const router = useRouter();
  const userScore = typeof userData?.score === "number" ? userData.score : 742;

  const { filtered, loading, activeTab, setActiveTab, query, setQuery, stats } = useMyProducts(user?.id, userScore);

  if (authLoading) return <LoadingScreen />;
  if (!user) return <LoadingScreen message="No hay sesión activa." />;

  return (
    <div style={{ display: "flex", height: "100vh", width: "100%", overflow: "hidden" }}>
      <Sidebar role={user.role} onSignOut={logout} />

      <div style={{ flex: 1, display: "flex", flexDirection: "column", background: PAGE_BG, overflow: "hidden" }}>
        {/* Header */}
        <header style={{
          background: SURFACE, borderBottom: `1px solid ${BORDER}`,
          padding: "1.2rem 1.8rem", display: "flex", alignItems: "center",
          justifyContent: "space-between", gap: "1rem", flexWrap: "wrap",
        }}>
          <div>
            <h1 style={{ margin: 0, fontSize: "1.3rem", fontWeight: 800, color: TEXT }}>Mis Productos</h1>
            <p style={{ margin: "0.2rem 0 0", fontSize: "0.88rem", color: TEXT_MUTED }}>
              Gestiona tus productos financieros activos
            </p>
          </div>

          {/* Search */}
          <div style={{
            display: "flex", alignItems: "center", gap: "0.75rem",
            padding: "0.75rem 1rem", background: "#F8FAFC",
            border: `1px solid ${BORDER}`, borderRadius: "14px",
            minWidth: "280px",
          }}>
            <SearchIcon />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar producto o empresa..."
              style={{ border: "none", outline: "none", background: "transparent", color: TEXT, fontSize: "0.95rem", width: "100%" }}
            />
          </div>
        </header>

        <main style={{ flex: 1, overflowY: "auto", padding: "1.8rem" }}>

          {/* Stats */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem", marginBottom: "1.8rem" }}>
            <StatCard label="Total productos" value={String(stats.total)} icon="📦" />
            <StatCard label="Productos activos" value={String(stats.activos)} icon="✅" accent />
            <StatCard label="Saldo pendiente" value={formatCurrency(stats.totalBalance)} icon="💰" />
            <StatCard label="Crédito aprobado" value={formatCurrency(stats.totalApproved)} icon="🏷️" />
          </div>

          {/* Tabs */}
          <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1.4rem", flexWrap: "wrap" }}>
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                style={{
                  border: "none", borderRadius: "10px", cursor: "pointer",
                  padding: "0.55rem 1.1rem", fontWeight: 700, fontSize: "0.88rem",
                  background: activeTab === tab.id ? BRAND : SURFACE,
                  color: activeTab === tab.id ? "#fff" : TEXT_MUTED,
                  boxShadow: activeTab === tab.id ? `0 4px 14px rgba(10,207,83,0.25)` : `0 1px 3px rgba(0,0,0,0.06)`,
                  transition: "all 0.15s",
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Product list */}
          {loading ? (
            <div style={{ textAlign: "center", padding: "3rem", color: TEXT_MUTED }}>Cargando productos...</div>
          ) : filtered.length === 0 ? (
            <EmptyState tab={activeTab} onExplore={() => router.push("/products")} />
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {filtered.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onDetail={() => router.push(`/my-products/${product.id}`)}
                  onPay={() => router.push(`/my-products/${product.id}/pay`)}
                />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function ProductCard({ product, onDetail, onPay }: { product: MyProduct; onDetail: () => void; onPay: () => void }) {
  const status = STATUS_CONFIG[product.status];
  const icon = TYPE_ICON[product.type] ?? "📄";
  const isPaid = product.balance === 0;

  return (
    <article style={{
      background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: "20px",
      padding: "1.4rem 1.6rem", boxShadow: "0 4px 16px rgba(15,23,42,0.04)",
      display: "grid", gridTemplateColumns: "auto 1fr auto", gap: "1.4rem", alignItems: "center",
    }}>
      {/* Icon */}
      <div style={{
        width: "52px", height: "52px", borderRadius: "16px",
        background: "#F0FDF4", display: "grid", placeItems: "center", fontSize: "1.5rem", flexShrink: 0,
      }}>
        {isPaid ? "✅" : icon}
      </div>

      {/* Info */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "1rem", alignItems: "center" }}>
        <div>
          <div style={{ fontWeight: 800, color: TEXT, fontSize: "1rem" }}>{product.name}</div>
          <div style={{ color: TEXT_MUTED, fontSize: "0.82rem", marginTop: "0.2rem", textTransform: "uppercase", letterSpacing: "0.06em" }}>
            {product.company}
          </div>
          <div style={{ marginTop: "0.5rem" }}>
            <span style={{
              display: "inline-flex", alignItems: "center", padding: "0.25rem 0.65rem",
              borderRadius: "999px", fontSize: "0.72rem", fontWeight: 800,
              background: status.bg, color: status.color,
            }}>
              {isPaid ? "PAGADO" : status.label}
            </span>
          </div>
        </div>

        <div>
          {product.approvedAmount ? (
            <>
              <div style={{ fontSize: "0.75rem", color: TEXT_MUTED, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>Monto aprobado</div>
              <div style={{ fontWeight: 800, color: TEXT, fontSize: "1.05rem", marginTop: "0.2rem" }}>{formatCurrency(product.approvedAmount)}</div>
            </>
          ) : (
            <>
              <div style={{ fontSize: "0.75rem", color: TEXT_MUTED, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>Monto máximo</div>
              <div style={{ fontWeight: 800, color: TEXT, fontSize: "1.05rem", marginTop: "0.2rem" }}>{formatCurrency(product.maxAmount)}</div>
            </>
          )}
        </div>

        <div>
          {product.balance !== undefined ? (
            <>
              <div style={{ fontSize: "0.75rem", color: TEXT_MUTED, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>Saldo pendiente</div>
              <div style={{ fontWeight: 800, color: isPaid ? TEXT_MUTED : BRAND, fontSize: "1.05rem", marginTop: "0.2rem" }}>
                {isPaid ? "¡No debe nada!" : formatCurrency(product.balance)}
              </div>
              {product.nextPayment && !isPaid && (
                <div style={{ fontSize: "0.78rem", color: TEXT_MUTED, marginTop: "0.2rem" }}>
                  Próximo pago: {formatDate(product.nextPayment)}
                </div>
              )}
            </>
          ) : (
            <>
              <div style={{ fontSize: "0.75rem", color: TEXT_MUTED, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>Solicitado el</div>
              <div style={{ fontWeight: 700, color: TEXT, fontSize: "0.95rem", marginTop: "0.2rem" }}>{formatDate(product.appliedAt)}</div>
            </>
          )}
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem", minWidth: "130px" }}>
        <button type="button" onClick={onDetail} style={{
          border: "none", borderRadius: "12px", background: BRAND, color: "#fff",
          padding: "0.65rem 1rem", fontWeight: 700, fontSize: "0.85rem", cursor: "pointer",
          boxShadow: "0 4px 12px rgba(10,207,83,0.2)",
        }}>
          Ver detalle
        </button>
        {isPaid ? (
          <div style={{
            textAlign: "center", padding: "0.65rem 1rem", fontWeight: 700, fontSize: "0.82rem",
            color: BRAND, borderRadius: "12px", background: "#EAFBF0",
          }}>
            No debe nada
          </div>
        ) : product.status === "activo" ? (
          <button type="button" onClick={onPay} style={{
            border: `1px solid ${BORDER}`, borderRadius: "12px", background: SURFACE,
            color: TEXT, padding: "0.65rem 1rem", fontWeight: 700, fontSize: "0.85rem", cursor: "pointer",
          }}>
            Pagar
          </button>
        ) : null}
      </div>
    </article>
  );
}

function StatCard({ label, value, icon, accent = false }: { label: string; value: string; icon: string; accent?: boolean }) {
  return (
    <div style={{
      background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: "16px",
      padding: "1.2rem 1.4rem", boxShadow: "0 2px 8px rgba(15,23,42,0.04)",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.6rem" }}>
        <span style={{ fontSize: "1.1rem" }}>{icon}</span>
        <span style={{ fontSize: "0.75rem", fontWeight: 700, color: TEXT_MUTED, textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</span>
      </div>
      <div style={{ fontSize: "1.6rem", fontWeight: 900, color: accent ? BRAND : TEXT }}>{value}</div>
    </div>
  );
}

function EmptyState({ tab, onExplore }: { tab: TabFilter; onExplore: () => void }) {
  const isTarjeta = tab === "tarjeta";

  if (isTarjeta) {
    return (
      <div style={{
        background: SURFACE, border: `1px dashed ${BORDER}`, borderRadius: "20px",
        padding: "3.5rem 2rem", textAlign: "center", color: TEXT_MUTED,
      }}>
        <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>🔍</div>
        <div style={{ fontWeight: 700, fontSize: "1rem", color: TEXT, marginBottom: "0.4rem" }}>
          No tienes solicitudes pendientes
        </div>
        <div style={{ fontSize: "0.9rem", marginBottom: "1.5rem" }}>
          Explora nuestro catálogo y solicita el producto que más te guste.
        </div>
        <button
          type="button"
          onClick={onExplore}
          style={{
            border: "none", borderRadius: "12px", cursor: "pointer",
            padding: "0.75rem 2rem", fontWeight: 700, fontSize: "0.95rem",
            background: BRAND, color: "#fff",
            boxShadow: `0 4px 14px ${BRAND}40`,
          }}
        >
          Explorar productos
        </button>
      </div>
    );
  }

  return (
    <div style={{
      background: SURFACE, border: `1px dashed ${BORDER}`, borderRadius: "20px",
      padding: "3.5rem 2rem", textAlign: "center", color: TEXT_MUTED,
    }}>
      <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>📭</div>
      <div style={{ fontWeight: 700, fontSize: "1rem", color: TEXT, marginBottom: "0.4rem" }}>Sin productos en esta categoría</div>
      <div style={{ fontSize: "0.9rem" }}>Explora nuestro catálogo y solicita el que más te convenga.</div>
    </div>
  );
}

function LoadingScreen({ message = "Cargando..." }: { message?: string }) {
  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: PAGE_BG, color: TEXT_MUTED }}>
      {message}
    </div>
  );
}

function SearchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M21 21L16.65 16.65M19 11C19 15.4183 15.4183 19 11 19C6.58172 19 3 15.4183 3 11C3 6.58172 6.58172 3 11 3C15.4183 3 19 6.58172 19 11Z"
        stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
