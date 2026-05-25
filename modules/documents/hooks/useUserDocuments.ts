"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { DocumentItem, DocumentStatus, getUserDocuments } from "../services/documentsService";

export type UiDocStatus = DocumentStatus;

export interface UiDoc {
  id: string;
  name: string;
  size: string;
  status: UiDocStatus;
  date: string;
}

const formatSize = (bytes: number) => {
  const mb = bytes / 1024 / 1024;
  if (mb >= 1) return `${mb.toFixed(1)} MB`;
  const kb = bytes / 1024;
  return `${kb.toFixed(0)} KB`;
};

const formatDate = (iso: string) =>
  new Date(iso).toLocaleString("es-CO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

export function useUserDocuments(userId: string | undefined) {
  const [docsRaw, setDocsRaw] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!userId) {
      setDocsRaw([]);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await getUserDocuments(userId);
      setDocsRaw(res);
    } catch (e) {
      const message = e instanceof Error ? e.message : "Error cargando documentos";
      // Si el backend responde 404, lo tratamos como "sin documentos" / "no implementado"
      // para no ensuciar la UI con un error rojo.
      if (/(^|\s)404(\s|$)|Not Found/i.test(message)) {
        setDocsRaw([]);
        setError(null);
        return;
      }

      console.error("Error loading documents from backend:", e);
      setError(message);
      setDocsRaw([]);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const docs: UiDoc[] = useMemo(() => {
    return docsRaw
      .slice()
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .map((d) => ({
        id: d.id,
        name: d.name,
        size: formatSize(d.sizeBytes),
        status: d.status,
        date: formatDate(d.createdAt),
      }));
  }, [docsRaw]);

  return { docs, loading, error, reload };
}
