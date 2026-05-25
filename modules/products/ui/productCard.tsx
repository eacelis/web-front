// src/modules/products/ui/components/ProductCard.tsx
"use client";

import React from "react";
import {
  Smartphone,
  Laptop,
  Tablet,
  Watch,
  Headphones,
  Gamepad2,
  Camera,
  Package,
  type LucideIcon,
} from "lucide-react";
import styles from "./index.module.css";

interface Product {
  id: string;
  name: string;
  company: string;
  type?: string;
  imageUrl: string;
  maxAmount: number;
  interestRate: number;
  term: string;
  scoreRequired: number;
}

interface ProductCardProps {
  product: Product;
  onApply: (productId: string) => void;
  disabled?: boolean;
}

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  SMARTPHONE:      Smartphone,
  LAPTOP:          Laptop,
  TABLET:          Tablet,
  SMARTWATCH:      Watch,
  HEADPHONES:      Headphones,
  GAMING_CONSOLE:  Gamepad2,
  CAMERA:          Camera,
  ACCESSORY:       Package,
  OTHER:           Package,
};

const CATEGORY_COLORS: Record<string, { bg: string; color: string }> = {
  SMARTPHONE:      { bg: "#EFF6FF", color: "#3B82F6" },
  LAPTOP:          { bg: "#F0FDF4", color: "#22C55E" },
  TABLET:          { bg: "#FFF7ED", color: "#F97316" },
  SMARTWATCH:      { bg: "#FDF4FF", color: "#A855F7" },
  HEADPHONES:      { bg: "#FFF1F2", color: "#F43F5E" },
  GAMING_CONSOLE:  { bg: "#ECFDF5", color: "#10B981" },
  CAMERA:          { bg: "#FFFBEB", color: "#F59E0B" },
  ACCESSORY:       { bg: "#F8FAFC", color: "#64748B" },
  OTHER:           { bg: "#F8FAFC", color: "#64748B" },
};

const ProductIcon: React.FC<{ type?: string }> = ({ type }) => {
  const key = (type ?? "OTHER").toUpperCase();
  const Icon = CATEGORY_ICONS[key] ?? Package;
  const { bg, color } = CATEGORY_COLORS[key] ?? CATEGORY_COLORS["OTHER"];

  return (
    <div
      style={{
        width: 48,
        height: 48,
        borderRadius: 12,
        background: bg,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      <Icon size={24} color={color} strokeWidth={1.75} />
    </div>
  );
};

const ProductCard: React.FC<ProductCardProps> = ({ product, onApply, disabled }) => {
  const [imgFailed, setImgFailed] = React.useState(!product.imageUrl);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("es-MX", {
      style: "currency",
      currency: "MXN",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);

  return (
    <div className={styles["productCard"]}>
      <div className={styles["productHeader"]}>
        {imgFailed ? (
          <ProductIcon type={product.type} />
        ) : (
          <img
            src={product.imageUrl}
            className={styles["productImage"]}
            alt={product.name}
            onError={() => setImgFailed(true)}
          />
        )}
        <div className={styles["productInfo"]}>
          <h3 className={styles["productName"]}>{product.name}</h3>
          <p className={styles["companyName"]}>{product.company}</p>
        </div>
      </div>

      <div className={styles["productDetails"]}>
        <div className={styles["detailRow"]}>
          <span className={styles["detailLabel"]}>Monto máximo</span>
          <span className={styles["detailValue"]}>{formatCurrency(product.maxAmount)}</span>
        </div>
        <div className={styles["detailRow"]}>
          <span className={styles["detailLabel"]}>Tasa anual</span>
          <span className={styles["detailValue"]}>{`Desde ${product.interestRate}%`}</span>
        </div>
        <div className={styles["detailRow"]}>
          <span className={styles["detailLabel"]}>Plazo</span>
          <span className={styles["detailValue"]}>{product.term}</span>
        </div>
        <div className={styles["detailRow"]}>
          <span className={styles["detailLabel"]}>Score requerido</span>
          <span className={styles["detailValue"]}>{product.scoreRequired}</span>
        </div>
      </div>

      <button
        className={styles["applyButton"]}
        disabled={disabled}
        onClick={() => onApply(product.id)}
      >
        {disabled ? "Enviando..." : "Solicitar ahora"}
      </button>
    </div>
  );
};

export default ProductCard;
