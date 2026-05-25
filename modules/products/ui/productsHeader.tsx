// src/modules/products/ui/components/ProductsHeader.tsx
"use client";

import React from "react";
import { Search, Sparkles, Bell, UserCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import styles from "./index.module.css";

interface ProductsHeaderProps {
  userName: string;
  userScore: number;
  userAvatar: string;
  totalProducts: number;
  searchTerm: string;
  sortBy: string;
  onSearchChange: (value: string) => void;
  onSearch: () => void;
  onSortChange: (value: string) => void;
}

const ProductsHeader: React.FC<ProductsHeaderProps> = ({
  userName,
  userAvatar,
  totalProducts,
  searchTerm,
  sortBy,
  onSearchChange,
  onSearch,
  onSortChange,
}) => {
  const router = useRouter();
  const [avatarFailed, setAvatarFailed] = React.useState(!userAvatar);

  React.useEffect(() => {
    setAvatarFailed(!userAvatar);
  }, [userAvatar]);

  const initial = (userName ?? "U").trim().charAt(0).toUpperCase();

  return (
    <>
      <div className={styles["column8"]}>
        <div className={styles["row-view6"]}>
          <div className={styles["column9"]}>
            <div className={styles["view20"]}>
              <span className={styles["text10"]}>Marketplace de Productos</span>
            </div>
            <div className={styles["view21"]}>
              <span className={styles["text11"]}>
                Descubre las mejores ofertas financieras filtradas para ti.
              </span>
            </div>
          </div>

          <div className={styles["row-view7"]}>
            <div className={styles["profileCard"]}>
              <div className={styles["profileInfo"]}>
                <span className={styles["profileName"]}>{userName || "Usuario"}</span>
              </div>

              <button
                type="button"
                onClick={() => router.push("/user-profile/notifications")}
                className={styles["iconButton"]}
                aria-label="Notificaciones"
                title="Notificaciones"
              >
                <Bell size={20} strokeWidth={1.8} />
              </button>

              {avatarFailed ? (
                <div style={{
                  width: 40, height: 40, borderRadius: "50%",
                  background: "linear-gradient(135deg, #22c55e, #16a34a)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  flexShrink: 0, color: "#fff", fontWeight: 700, fontSize: 16,
                }}>
                  {initial}
                </div>
              ) : (
                <img
                  src={userAvatar}
                  className={styles["profileAvatar"]}
                  alt="avatar"
                  onError={() => setAvatarFailed(true)}
                />
              )}
            </div>
          </div>
        </div>

        <div className={styles["row-view9"]}>
          <div className={styles["row-view10"]}>
            <Search size={16} color="#94a3b8" strokeWidth={2} style={{ flexShrink: 0 }} />
            <div className={styles["view24"]}>
              <input
                type="text"
                placeholder="Buscar por banco, producto o beneficio..."
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && onSearch()}
                className={styles["searchInput"]}
              />
            </div>
          </div>
          <div className={styles["row-view11"]}>
            <div className={styles["view25"]}>
              <span className={styles["text13"]}>Ordenar por</span>
            </div>
            <select
              className={styles["sortSelect"]}
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
            >
              <option value="price_asc">Precio: Menor a Mayor</option>
              <option value="price_desc">Precio: Mayor a Menor</option>
              <option value="rate_asc">Tasa: Menor a Mayor</option>
              <option value="rate_desc">Tasa: Mayor a Menor</option>
            </select>
          </div>
        </div>
      </div>

      <div className={styles["row-view12"]}>
        <div className={styles["row-view3"]}>
          <div style={{
            width: 40, height: 40, borderRadius: 12,
            background: "#f0fdf4",
            display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
          }}>
            <Sparkles size={22} color="#22c55e" strokeWidth={1.75} />
          </div>
          <div className={styles["view28"]}>
            <span className={styles["text"]}>Resultados destacados</span>
          </div>
        </div>
        <div className={styles["view29"]}>
          <span className={styles["text11"]}>{`${totalProducts} productos encontrados`}</span>
        </div>
      </div>
    </>
  );
};

export default ProductsHeader;
