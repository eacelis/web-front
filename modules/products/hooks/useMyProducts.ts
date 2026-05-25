"use client";

import { useState, useEffect, useMemo } from "react";
import {
  getUserMyProducts,
  UserProductItem,
} from "@/modules/products/services/productService";

export type TabFilter = "todos" | "prestamo" | "tarjeta" | "ahorro";
export type ProductStatus = "activo" | "pendiente" | "rechazado";

export interface MyProduct {
  id: string;
  productId: string;
  name: string;
  company: string;
  type: string;
  imageUrl: string;
  companyLogo: string;
  minAmount: number;
  maxAmount: number;
  interestRate: number;
  term: string;
  benefits: string[];
  requirements: string[];
  scoreRequired: number;
  isActive: boolean;
  status: ProductStatus;
  appliedAt: string;
  approvedAmount?: number;
  nextPayment?: string;
  balance?: number;
  loanId?: string | null;
}

const STATUS_TYPE_MAP: Record<string, string> = {
  activo: "prestamo",
  pendiente: "tarjeta",
  rechazado: "ahorro",
};

function toMyProduct(item: UserProductItem): MyProduct {
  const type = STATUS_TYPE_MAP[item.status] ?? "prestamo";
  return {
    id: item.id,
    productId: item.productId,
    name: item.productName,
    company: item.brand,
    type,
    imageUrl: item.productImage ?? "",
    companyLogo: "",
    minAmount: 0,
    maxAmount: item.price,
    interestRate: 0,
    term: "",
    benefits: [],
    requirements: [],
    scoreRequired: 0,
    isActive: item.status === "activo",
    status: item.status,
    appliedAt: item.appliedAt,
    approvedAmount: item.approvedAmount,
    nextPayment: item.nextPayment,
    balance: item.balance,
    loanId: item.loanId,
  };
}

export function useMyProducts(userId: string | undefined, _userScore: number = 742) {
  const [allProducts, setAllProducts] = useState<MyProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabFilter>("todos");
  const [query, setQuery] = useState("");

  const [stats, setStats] = useState({ total: 0, activos: 0, totalBalance: 0, totalApproved: 0 });

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      try {
        if (!userId) {
          setAllProducts([]);
          setStats({ total: 0, activos: 0, totalBalance: 0, totalApproved: 0 });
          return;
        }

        const data = await getUserMyProducts(userId);

        if (!cancelled) {
          setAllProducts(data.products.map(toMyProduct));
          setStats({
            total: data.total,
            activos: data.activos,
            totalBalance: data.totalBalance,
            totalApproved: data.totalApproved,
          });
        }
      } catch (e) {
        console.error("Error loading my products:", e);
        if (!cancelled) {
          setAllProducts([]);
          setStats({ total: 0, activos: 0, totalBalance: 0, totalApproved: 0 });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const filtered = useMemo(() => {
    let list = allProducts;
    if (activeTab !== "todos") list = list.filter((p) => p.type === activeTab);
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.company.toLowerCase().includes(q),
      );
    }
    return list;
  }, [allProducts, activeTab, query]);

  return { filtered, loading, activeTab, setActiveTab, query, setQuery, stats };
}
