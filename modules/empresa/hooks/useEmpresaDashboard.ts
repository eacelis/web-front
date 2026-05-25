"use client";

import { useState, useEffect, useCallback } from "react";
import { getEmpresaProducts } from "../services/empresaService";
import { Product } from "@/modules/products/services/productService";

export function useEmpresaDashboard(empresaId: string) {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!empresaId) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await getEmpresaProducts().catch(() => []);
      setProducts(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al cargar productos");
    } finally {
      setIsLoading(false);
    }
  }, [empresaId]);

  useEffect(() => {
    load();
  }, [load]);

  return { products, isLoading, error, reload: load };
}
