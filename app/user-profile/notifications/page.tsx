"use client";

import { useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import productsData from "@/data/products.json";
import { useAuth } from "@/modules/auth/hooks/useAuth";
import { getUserById } from "@/modules/users/services/userService";
import { Sidebar } from "@/shared/ui/sideBar";
import Footer from "@/shared/ui/footer";

type NotificationCategory = "all" | "credit";
type NotificationTone = "success" | "info" | "warning" | "danger";

interface NotificationItem {
  id: string;
  category: Exclude<NotificationCategory, "all">;
  tone: NotificationTone;
  title: string;
  message: string;
  timeLabel: string;
  actionLabel: string;
  actionPath: string;
  meta?: string;
}

const PAGE_BG = "#F3F6FB";
const SURFACE = "#FFFFFF";
const BORDER = "#E7ECF3";
const TEXT = "#1E293B";
const TEXT_MUTED = "#64748B";
const BRAND = "#22C55E";
const BRAND_DARK = "#16A34A";

const toneStyles: Record<NotificationTone, {
  iconBg: string;
  iconColor: string;
  cardBorder: string;
  buttonBg: string;
  buttonColor: string;
}> = {
  success: {
    iconBg: "#E9F9EE",
    iconColor: "#16A34A",
    cardBorder: "#DDF4E4",
    buttonBg: "#22C55E",
    buttonColor: "#062B12",
  },
  info: {
    iconBg: "#EAF2FF",
    iconColor: "#3B82F6",
    cardBorder: "#E0EAFE",
    buttonBg: "#FFFFFF",
    buttonColor: "#1E293B",
  },
  warning: {
    iconBg: "#FFF4D8",
    iconColor: "#F59E0B",
    cardBorder: "#FCE7B0",
    buttonBg: "#FFFFFF",
    buttonColor: "#1E293B",
  },
  danger: {
    iconBg: "#FDEBEC",
    iconColor: "#EF4444",
    cardBorder: "#FAD0D2",
    buttonBg: "#DC2626",
    buttonColor: "#FFFFFF",
  },
};

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);

const formatRelativeTime = (days: number) => {
  if (days <= 0) return "Hoy";
  if (days === 1) return "Ayer";
  return `Hace ${days} días`;
};

const categoryLabels: Record<NotificationCategory, string> = {
  all: "Todas",
  credit: "Préstamos y Créditos",
};

export default function NotificationsPage() {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<NotificationCategory>("all");
  const [query, setQuery] = useState("");

  const currentUser = useMemo(() => {
    return user ? getUserById(user.id) : undefined;
  }, [user]);

  const notifications = useMemo<NotificationItem[]>(() => {
    if (!currentUser || !currentUser.userProfile || !currentUser.creditBreakdown) {
      return [];
    }

    const score = currentUser.userProfile.score;
    const scoreLevel = currentUser.userProfile.scoreLevel;
    const creditUsage = currentUser.creditBreakdown.creditUsage.percentage;
    const paymentHistory = currentUser.creditBreakdown.paymentHistory.percentage;
    const accountAge = currentUser.creditBreakdown.accountAge.years;
    const monthHistory = currentUser.creditHistory?.month.scores ?? [];
    const scoreDelta =
      monthHistory.length > 1 ? monthHistory[monthHistory.length - 1] - monthHistory[0] : 0;

    const eligibleProducts = productsData.products
      .filter((product) => product.isActive && product.scoreRequired <= score)
      .sort((a, b) => a.scoreRequired - b.scoreRequired);

    const featuredLoan = eligibleProducts.find((product) => product.type === "prestamo");
    const featuredCard = eligibleProducts.find((product) => product.type === "tarjeta");
    const items: NotificationItem[] = [
      {
        id: "score-update",
        category: "credit",
        tone: scoreDelta >= 0 ? "success" : "warning",
        title:
          scoreDelta >= 0
            ? `Tu score subió ${scoreDelta} puntos`
            : `Tu score bajó ${Math.abs(scoreDelta)} puntos`,
        message:
          scoreDelta >= 0
            ? `Ahora estás en ${score} pts (${scoreLevel}), con un percentil sólido para seguir buscando mejores productos.`
            : `Tu score actual es ${score} pts (${scoreLevel}). Revisar tu actividad reciente puede ayudarte a recuperar terreno.`,
        timeLabel: "Hoy, 10:30 AM",
        actionLabel: "Ver dashboard",
        actionPath: "/user-profile",
        meta: `Última actualización ${currentUser.userProfile.lastUpdate}`,
      },
    ];

    if (featuredLoan) {
      items.push({
        id: "eligible-loan",
        category: "credit",
        tone: "success",
        title: `${featuredLoan.name} encaja con tu perfil`,
        message: `Tu score ya te permite aplicar a ${featuredLoan.company}. Monto estimado entre ${formatCurrency(featuredLoan.minAmount)} y ${formatCurrency(featuredLoan.maxAmount)}.`,
        timeLabel: "Hace 4 horas",
        actionLabel: "Explorar productos",
        actionPath: "/search-products",
        meta: `${eligibleProducts.length} opciones compatibles`,
      });
    }

    if (featuredCard) {
      items.push({
        id: "card-opportunity",
        category: "credit",
        tone: "info",
        title: `Nueva opción destacada: ${featuredCard.name}`,
        message: `También tienes acceso a productos tipo tarjeta con un score requerido desde ${featuredCard.scoreRequired} puntos.`,
        timeLabel: formatRelativeTime(1),
        actionLabel: "Buscar tarjetas",
        actionPath: "/search-products",
        meta: featuredCard.company,
      });
    }

    if (creditUsage >= 40) {
      items.push({
        id: "credit-usage-alert",
        category: "credit",
        tone: creditUsage >= 60 ? "danger" : "warning",
        title: "Conviene bajar tu uso de crédito",
        message: `Hoy estás usando ${creditUsage}% de tus cupos. Reducir esa proporción puede ayudarte a mejorar tu score en próximas actualizaciones.`,
        timeLabel: formatRelativeTime(3),
        actionLabel: "Ver detalle",
        actionPath: "/user-profile",
        meta: "Salud financiera",
      });
    }

    return items;
  }, [currentUser]);

  const filteredNotifications = useMemo(() => {
    return notifications.filter((item) => {
      const matchesTab = activeTab === "all" || item.category === activeTab;
      const searchable = `${item.title} ${item.message} ${item.meta ?? ""}`.toLowerCase();
      const matchesQuery = searchable.includes(query.toLowerCase());
      return matchesTab && matchesQuery;
    });
  }, [activeTab, notifications, query]);

  const counts = useMemo(() => {
    return {
      all: notifications.length,
      credit: notifications.filter((item) => item.category === "credit").length,
    };
  }, [notifications]);

  if (isLoading) {
    return <LoadingState message="Cargando notificaciones..." />;
  }

  if (!user) {
    return <LoadingState message="No hay sesión activa. Redirigiendo..." />;
  }

  const avatar = user.avatar || currentUser?.avatar || "";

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
            padding: "1.25rem 1.75rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "1rem",
            flexWrap: "wrap",
          }}
        >
          <div style={{ flex: 1, minWidth: "320px", maxWidth: "680px" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.75rem",
                padding: "0.95rem 1.1rem",
                background: "#F8FAFC",
                border: `1px solid ${BORDER}`,
                borderRadius: "16px",
              }}
            >
              <SearchIcon />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Buscar notificaciones o documentos..."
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
            <button
              type="button"
              onClick={() => setActiveTab("all")}
              style={{
                width: "44px",
                height: "44px",
                borderRadius: "14px",
                border: `1px solid ${BORDER}`,
                background: "#F8FAFC",
                display: "grid",
                placeItems: "center",
                cursor: "pointer",
              }}
              aria-label="Ver todas las notificaciones"
            >
              <BellIcon color={TEXT} />
            </button>

            <div style={{ display: "flex", alignItems: "center", gap: "0.85rem" }}>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontWeight: 700, color: TEXT }}>{user.name}</div>
                <div style={{ color: TEXT_MUTED, fontSize: "0.86rem" }}>
                  {currentUser?.userProfile?.scoreLevel ?? "Usuario"} · {counts.all} avisos
                </div>
              </div>
              <Avatar name={user.name} src={avatar} />
            </div>
          </div>
        </header>

        <main style={{ flex: 1, overflowY: "auto" }}>
          <div
            style={{
              maxWidth: "820px",
              margin: "0 auto",
              padding: "2rem 1.75rem 2.5rem",
            }}
          >
            <section style={{ marginBottom: "1.5rem" }}>
              <h1
                style={{
                  margin: 0,
                  fontSize: "2.1rem",
                  lineHeight: 1.15,
                  color: TEXT,
                  fontWeight: 800,
                }}
              >
                Centro de Notificaciones
              </h1>
              <p style={{ margin: "0.7rem 0 0", color: TEXT_MUTED, fontSize: "1rem" }}>
                Mantente al tanto del estado de tu perfil, tus documentos y las oportunidades
                financieras disponibles para ti.
              </p>
            </section>

            <section
              style={{
                borderBottom: `1px solid ${BORDER}`,
                display: "flex",
                gap: "1.5rem",
                marginBottom: "1.75rem",
                overflowX: "auto",
              }}
            >
              {(Object.keys(categoryLabels) as NotificationCategory[]).map((tab) => {
                const isActive = tab === activeTab;
                return (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    style={{
                      padding: "0.8rem 0.1rem",
                      border: "none",
                      background: "transparent",
                      borderBottom: isActive ? `3px solid ${BRAND}` : "3px solid transparent",
                      color: isActive ? BRAND_DARK : "#94A3B8",
                      fontWeight: isActive ? 700 : 500,
                      fontSize: "1rem",
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {categoryLabels[tab]}{" "}
                    <span style={{ color: isActive ? BRAND_DARK : "#CBD5E1" }}>
                      ({counts[tab]})
                    </span>
                  </button>
                );
              })}
            </section>

            <section style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {filteredNotifications.length > 0 ? (
                filteredNotifications.map((notification) => (
                  <NotificationCard
                    key={notification.id}
                    notification={notification}
                    onAction={() => router.push(notification.actionPath)}
                  />
                ))
              ) : (
                <div
                  style={{
                    background: SURFACE,
                    border: `1px dashed ${BORDER}`,
                    borderRadius: "24px",
                    padding: "2.5rem 2rem",
                    textAlign: "center",
                  }}
                >
                  <div
                    style={{
                      width: "64px",
                      height: "64px",
                      margin: "0 auto 1rem",
                      borderRadius: "20px",
                      display: "grid",
                      placeItems: "center",
                      background: "#F8FAFC",
                    }}
                  >
                    <BellIcon color="#94A3B8" />
                  </div>
                  <h2 style={{ margin: 0, color: TEXT, fontSize: "1.2rem" }}>
                    No encontramos resultados
                  </h2>
                  <p style={{ margin: "0.6rem auto 0", maxWidth: "440px", color: TEXT_MUTED }}>
                    Ajusta tu búsqueda o cambia de pestaña para ver otras actualizaciones de tu
                    cuenta.
                  </p>
                </div>
              )}
            </section>
          </div>

          <div style={{ padding: "0 1.75rem 1.5rem" }}>
            <Footer />
          </div>
        </main>
      </div>
    </div>
  );
}

function NotificationCard({
  notification,
  onAction,
}: {
  notification: NotificationItem;
  onAction: () => void;
}) {
  const tone = toneStyles[notification.tone];

  return (
    <article
      style={{
        background: SURFACE,
        borderRadius: "22px",
        border: `1px solid ${tone.cardBorder}`,
        padding: "1.35rem 1.45rem",
        boxShadow: "0 12px 30px rgba(15, 23, 42, 0.04)",
      }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "auto 1fr auto",
          gap: "1rem",
          alignItems: "center",
        }}
      >
        <div
          style={{
            width: "46px",
            height: "46px",
            borderRadius: "15px",
            display: "grid",
            placeItems: "center",
            background: tone.iconBg,
            color: tone.iconColor,
            flexShrink: 0,
          }}
        >
          <NotificationIcon tone={notification.tone} />
        </div>

        <div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
              flexWrap: "wrap",
              marginBottom: "0.35rem",
            }}
          >
            <h2 style={{ margin: 0, color: TEXT, fontSize: "1.1rem", fontWeight: 800 }}>
              {notification.title}
            </h2>
            {notification.meta && (
              <span
                style={{
                  padding: "0.25rem 0.6rem",
                  borderRadius: "999px",
                  fontSize: "0.72rem",
                  background: "#F8FAFC",
                  color: TEXT_MUTED,
                  border: `1px solid ${BORDER}`,
                }}
              >
                {notification.meta}
              </span>
            )}
          </div>

          <p style={{ margin: 0, color: TEXT_MUTED, lineHeight: 1.55, fontSize: "0.97rem" }}>
            {notification.message}
          </p>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-end",
            gap: "0.9rem",
            minWidth: "170px",
          }}
        >
          <span style={{ color: "#94A3B8", fontSize: "0.85rem", whiteSpace: "nowrap" }}>
            {notification.timeLabel}
          </span>
          <button
            onClick={onAction}
            style={{
              background: tone.buttonBg,
              color: tone.buttonColor,
              border:
                notification.tone === "success" || notification.tone === "danger"
                  ? "none"
                  : `1px solid ${BORDER}`,
              borderRadius: "14px",
              padding: "0.85rem 1.2rem",
              minWidth: "140px",
              fontWeight: 700,
              fontSize: "0.95rem",
              cursor: "pointer",
              boxShadow:
                notification.tone === "success"
                  ? "0 10px 24px rgba(34, 197, 94, 0.2)"
                  : "none",
            }}
          >
            {notification.actionLabel}
          </button>
        </div>
      </div>
    </article>
  );
}

function NotificationIcon({ tone }: { tone: NotificationTone }) {
  if (tone === "success") {
    return <CheckCircleIcon color={toneStyles.success.iconColor} />;
  }

  if (tone === "danger") {
    return <AlertIcon color={toneStyles.danger.iconColor} />;
  }

  if (tone === "warning") {
    return <ClockIcon color={toneStyles.warning.iconColor} />;
  }

  return <FileIcon color={toneStyles.info.iconColor} />;
}

function Avatar({ name, src }: { name: string; src?: string }) {
  if (src) {
    return (
      <img
        src={src}
        alt={name}
        style={{
          width: "44px",
          height: "44px",
          borderRadius: "14px",
          objectFit: "cover",
          border: `1px solid ${BORDER}`,
        }}
      />
    );
  }

  return (
    <div
      style={{
        width: "44px",
        height: "44px",
        borderRadius: "14px",
        background: "#DCFCE7",
        color: BRAND_DARK,
        display: "grid",
        placeItems: "center",
        fontWeight: 800,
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
      }}
    >
      <div style={{ textAlign: "center" }}>
        <div
          style={{
            width: "42px",
            height: "42px",
            margin: "0 auto 1rem",
            borderRadius: "999px",
            border: `4px solid ${BRAND}`,
            borderTopColor: "transparent",
            animation: "spin 1s linear infinite",
          }}
        />
        <p style={{ margin: 0, color: TEXT_MUTED }}>{message}</p>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

function IconBase({
  children,
  color,
  viewBox = "0 0 24 24",
}: {
  children: ReactNode;
  color: string;
  viewBox?: string;
}) {
  return (
    <svg width="22" height="22" viewBox={viewBox} fill="none" aria-hidden="true">
      <g stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {children}
      </g>
    </svg>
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
    <IconBase color={color}>
      <path d="M15 17H5.5C5.1 17 4.9 16.5 5.2 16.2L6 15.3V10C6 6.7 8.2 4 11.2 4C14.2 4 16.4 6.7 16.4 10V15.3L17.2 16.2C17.5 16.5 17.3 17 16.9 17H15" />
      <path d="M10 20C10.3 20.6 11 21 11.7 21C12.4 21 13.1 20.6 13.4 20" />
    </IconBase>
  );
}

function CheckCircleIcon({ color }: { color: string }) {
  return (
    <IconBase color={color}>
      <circle cx="12" cy="12" r="8" />
      <path d="M9.4 12.3L11.2 14.1L14.8 10.5" />
    </IconBase>
  );
}

function ClockIcon({ color }: { color: string }) {
  return (
    <IconBase color={color}>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8V12L14.8 14.2" />
    </IconBase>
  );
}

function AlertIcon({ color }: { color: string }) {
  return (
    <IconBase color={color}>
      <path d="M12 4.6L19 17.2C19.3 17.8 18.9 18.5 18.2 18.5H5.8C5.1 18.5 4.7 17.8 5 17.2L12 4.6Z" />
      <path d="M12 9V12.8" />
      <path d="M12 15.8H12.01" />
    </IconBase>
  );
}

function FileIcon({ color }: { color: string }) {
  return (
    <IconBase color={color}>
      <path d="M9 3.8H15L18 6.8V18.2C18 18.6 17.6 19 17.2 19H8.8C8.4 19 8 18.6 8 18.2V4.6C8 4.2 8.4 3.8 8.8 3.8H9Z" />
      <path d="M14.8 3.8V7H18" />
      <path d="M10 11H16" />
      <path d="M10 14H14" />
    </IconBase>
  );
}
