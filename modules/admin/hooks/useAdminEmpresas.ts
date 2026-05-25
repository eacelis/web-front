"use client";

import { useState, useEffect, useCallback } from "react";
import { listEmpresas, EmpresaItem, EmpresasResponse } from "../services/adminEmpresasService";

export function useAdminEmpresas() {
  const [data, setData] = useState<EmpresasResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await listEmpresas();
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al cargar empresas");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const toggleActive = useCallback(async (id: string) => {
    const { toggleCompanyActive } = await import("../services/adminEmpresasService");
    const result = await toggleCompanyActive(id);
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        companies: prev.companies.map((c) =>
          c.id === id ? { ...c, isActive: result.isActive } : c
        ),
        activeCompanies: prev.companies.reduce((count, c) => {
          if (c.id === id) return result.isActive ? count + 1 : Math.max(0, count - 1);
          return count + (c.isActive ? 0 : 0);
        }, 0),
      };
    });
  }, []);

  return { data, loading, error, refetch: fetchData, toggleActive, setData };
}