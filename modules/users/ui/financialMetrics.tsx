// src/modules/user-profile/ui/components/FinancialMetrics.tsx
"use client";

import React from "react";
import { TrendingUp, Wallet, ShoppingBag } from "lucide-react";
import styles from "./index.module.css";

interface FinancialMetricsProps {
  metrics: {
    income:   { value: number; variation: number };
    savings:  { value: number; variation: number };
    expenses: { value: number; variation: number };
  };
  formatCurrency: (amount: number) => string;
}

const METRIC_CONFIG = [
  {
    key:   "income"   as const,
    label: "Ingreso Total",
    Icon:  TrendingUp,
    bg:    "#f0fdf4",
    color: "#22c55e",
    styleIndex: 0,
  },
  {
    key:   "savings"  as const,
    label: "Ahorros",
    Icon:  Wallet,
    bg:    "#eff6ff",
    color: "#3b82f6",
    styleIndex: 1,
  },
  {
    key:   "expenses" as const,
    label: "Gastos",
    Icon:  ShoppingBag,
    bg:    "#fff7ed",
    color: "#f97316",
    styleIndex: 2,
  },
] as const;

const getVariationColor = (v: number) => v > 0 ? "#22c55e" : v < 0 ? "#ef4444" : "#64748b";
const getVariationSymbol = (v: number) => v > 0 ? "+" : "";

const FinancialMetrics: React.FC<FinancialMetricsProps> = ({ metrics, formatCurrency }) => {
  return (
    <div className={styles["row-view3"]}>
      {METRIC_CONFIG.map(({ key, label, Icon, bg, color, styleIndex }) => {
        const { value, variation } = metrics[key];
        const vColor = getVariationColor(variation);
        const i = styleIndex;

        return (
          <div key={key} className={styles[`column${i === 0 ? "3" : i === 1 ? "4" : "5"}`]}>
            <div className={styles[i === 2 ? "row-view4" : i === 1 ? "row-view5" : "row-view4"]}>
              <div style={{
                width: 36, height: 36, borderRadius: 10, background: bg,
                display: "flex", alignItems: "center", justifyContent: "center",
                flexShrink: 0, marginRight: 10,
              }}>
                <Icon size={18} color={color} strokeWidth={1.8} />
              </div>
              <button
                className={styles["button"]}
                style={{ backgroundColor: vColor + "20" }}
                onClick={() => alert(`Detalles de ${label.toLowerCase()}`)}
              >
                <span className={styles["text4"]} style={{ color: vColor }}>
                  {`${getVariationSymbol(variation)}${variation}%`}
                </span>
              </button>
            </div>

            <div className={styles[`view${i === 0 ? "5" : i === 1 ? "7" : "9"}`]}>
              <span className={styles[`text${i === 0 ? "5" : i === 1 ? "7" : "10"}`]}>
                {label}
              </span>
            </div>

            <div className={styles[`view${i === 0 ? "6" : i === 1 ? "8" : "10"}`]}>
              <span className={styles[`text${i === 0 ? "6" : i === 1 ? "8" : "11"}`]}>
                {formatCurrency(value)}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default FinancialMetrics;
