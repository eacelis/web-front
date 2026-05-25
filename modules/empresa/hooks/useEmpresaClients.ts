"use client";

import { useState, useEffect, useCallback } from "react";
import {
  getEmpresaProducts,
  approveApplication,
  rejectApplication,
} from "../services/empresaService";
import { Product } from "@/modules/products/services/productService";
import {
  Application,
  getCompanyApplications,
} from "@/modules/applications/services/applicationService";

export function useEmpresaClients(empresaId: string) {
  const [applications, setApplications] = useState<Application[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!empresaId) return;
    setIsLoading(true);
    setError(null);
    try {
      const [apps, prods] = await Promise.all([
        getCompanyApplications(empresaId).catch(() => []),
        getEmpresaProducts().catch(() => []),
      ]);
      setApplications(apps);
      setProducts(prods);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al cargar candidatos");
    } finally {
      setIsLoading(false);
    }
  }, [empresaId]);

  useEffect(() => {
    load();
  }, [load]);

  const approve = async (applicationId: string) => {
    const previous = applications.find((a) => a.id === applicationId);
    // Actualización optimista inmediata
    setApplications((prev) =>
      prev.map((app) =>
        app.id === applicationId ? { ...app, status: "APPROVED" } : app
      )
    );
    try {
      await approveApplication(applicationId);
    } catch (err) {
      console.error("Error aprobando solicitud:", err);
      // Revertir al estado anterior
      if (previous) {
        setApplications((prev) =>
          prev.map((app) =>
            app.id === applicationId ? { ...app, status: previous.status } : app
          )
        );
      }
    }
  };

  const reject = async (applicationId: string) => {
    const previous = applications.find((a) => a.id === applicationId);
    // Actualización optimista inmediata
    setApplications((prev) =>
      prev.map((app) =>
        app.id === applicationId ? { ...app, status: "REJECTED" } : app
      )
    );
    try {
      await rejectApplication(applicationId);
    } catch (err) {
      console.error("Error rechazando solicitud:", err);
      // Revertir al estado anterior
      if (previous) {
        setApplications((prev) =>
          prev.map((app) =>
            app.id === applicationId ? { ...app, status: previous.status } : app
          )
        );
      }
    }
  };

  return { applications, products, isLoading, error, reload: load, approve, reject };
}
