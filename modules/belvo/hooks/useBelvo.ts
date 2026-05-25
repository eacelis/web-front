"use client";

import { useState, useCallback } from "react";
import {
  getBelvoWidgetToken,
  syncBelvoLink,
  BelvoLink,
  BelvoSyncResult,
} from "../services/belvoService";

declare global {
  interface Window {
    belvoSDK?: {
      createWidget: (
        token: string,
        options: {
          callback: (link: string, institution: string) => void;
          onExit: (data: unknown) => void;
          onError: (data: unknown) => void;
        }
      ) => { build: () => void };
    };
  }
}

export function useBelvo() {
  const [link, setLink] = useState<BelvoLink | null>(null);
  const [syncResult, setSyncResult] = useState<BelvoSyncResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadBelvoScript = (): Promise<void> =>
    new Promise((resolve, reject) => {
      if (window.belvoSDK) { resolve(); return; }
      const script = document.createElement("script");
      script.src = "https://cdn.belvo.io/belvo-connect.min.js";
      script.onload = () => resolve();
      script.onerror = () => reject(new Error("No se pudo cargar el SDK de Belvo"));
      document.head.appendChild(script);
    });

  const openWidget = useCallback(async (onConnected?: () => void) => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const { access } = await getBelvoWidgetToken();
      if (!access) throw new Error("Token de Belvo inválido");

      await loadBelvoScript();

      window.belvoSDK!.createWidget(access, {
        callback: async (linkId: string, institution: string) => {
          const newLink: BelvoLink = {
            id: linkId,
            institution,
            status: "valid",
            createdAt: new Date().toISOString(),
          };
          setLink(newLink);
          try {
            const result = await syncBelvoLink(linkId, institution);
            setSyncResult(result);
            setSuccess(
              `Cuenta conectada. ${result.accountsSaved} cuenta(s) y ${result.transactionsSaved} transacción(es) sincronizadas.`
            );
          } catch {
            setSuccess("Cuenta conectada exitosamente con Belvo");
          }
          setLoading(false);
          onConnected?.();
        },
        onExit: () => {
          setLoading(false);
        },
        onError: () => {
          setError("Error al conectar con Belvo. Intenta de nuevo.");
          setLoading(false);
        },
      }).build();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al abrir la conexión Belvo");
      setLoading(false);
    }
  }, []);

  const syncData = useCallback(async () => {
    if (!link) return;
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const result = await syncBelvoLink(link.id, link.institution);
      setSyncResult(result);
      setSuccess(`${result.accountsSaved} cuenta(s) y ${result.transactionsSaved} transacción(es) sincronizadas`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al sincronizar datos");
    } finally {
      setLoading(false);
    }
  }, [link]);

  const revoke = useCallback(() => {
    setLink(null);
    setSyncResult(null);
    setSuccess("Acceso Belvo desconectado");
  }, []);

  return {
    link,
    syncResult,
    loading,
    error,
    success,
    openWidget,
    syncData,
    revoke,
  };
}
