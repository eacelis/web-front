"use client";

import { useState, useEffect, useCallback } from "react";
import {
  fetchUserAndScoreFromAPI,
  fetchScoreHistoryFromAPI,
  getScoreLevel,
  formatCurrency,
  UserProfile,
  CreditBreakdown,
  CreditHistory,
  User,
} from "../services/userService";

interface UseUserDataProps {
  userId: string;
}

interface UseUserDataReturn {
  userProfile: UserProfile | null;
  creditBreakdown: CreditBreakdown | null;
  creditHistory: CreditHistory | null;
  loading: boolean;
  error: string | null;
  downloading: boolean;
  selectedPeriod: string;
  setSelectedPeriod: (period: string) => void;
  handlePeriodChange: (period: string) => Promise<void>;
  handleDownload: () => Promise<void>;
  scoreLevelInfo: { label: string; color: string; bgColor: string; description: string } | null;
  getVariationColor: (variation: number) => string;
  getVariationSymbol: (variation: number) => string;
  formatCurrency: (amount: number) => string;
}

export function useUserData({ userId }: UseUserDataProps): UseUserDataReturn {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [creditBreakdown, setCreditBreakdown] = useState<CreditBreakdown | null>(null);
  const [creditHistory, setCreditHistory] = useState<CreditHistory | null>(null);
  const [allCreditHistory, setAllCreditHistory] = useState<NonNullable<User["creditHistory"]> | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState<string>("week");

  const loadUserData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [{ userProfile: profile, creditBreakdown: breakdown }, history] = await Promise.all([
        fetchUserAndScoreFromAPI(userId),
        fetchScoreHistoryFromAPI(userId),
      ]);

      setUserProfile(profile);
      setCreditBreakdown(breakdown);
      setAllCreditHistory(history);
      setCreditHistory(history.week);
    } catch (error) {
      console.error("Error loading user data:", error);
      setUserProfile(null);
      setCreditBreakdown(null);
      setCreditHistory(null);
      setAllCreditHistory(null);
      setError(error instanceof Error ? error.message : "Error al cargar los datos");
    } finally {
      setLoading(false);
    }
  }, [userId]);

  const handlePeriodChange = useCallback(async (period: string) => {
    setSelectedPeriod(period);
    if (allCreditHistory) {
      const key = period as keyof NonNullable<User["creditHistory"]>;
      setCreditHistory(allCreditHistory[key] ?? null);
    }
  }, [allCreditHistory]);

  const handleDownload = useCallback(async () => {
    if (!userProfile || !allCreditHistory) return;

    setDownloading(true);
    try {
      const history = allCreditHistory.week;

      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <title>Historial Crediticio - ${userProfile.name}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 40px; }
            h1 { color: #0F172A; border-bottom: 2px solid #22C55E; }
            .score { font-size: 48px; font-weight: bold; color: #22C55E; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #E2E8F0; padding: 12px; text-align: center; }
            th { background: #F1F5F9; }
          </style>
        </head>
        <body>
          <h1>Historial Crediticio</h1>
          <p><strong>Usuario:</strong> ${userProfile.name}</p>
          <p><strong>Email:</strong> ${userProfile.email}</p>
          <p><strong>Score actual:</strong> <span class="score">${userProfile.score}</span></p>
          <p><strong>Nivel:</strong> ${userProfile.scoreLevel}</p>
          <p><strong>Percentil:</strong> ${userProfile.scorePercentile}%</p>
          <h2>Evolución del Score (Última semana)</h2>
          <table>
            <thead><tr><th>Fecha</th><th>Score</th></tr></thead>
            <tbody>
              ${history.dates
                .map((date, i) => `<tr><td>${date}</td><td>${history.scores[i]}</td></tr>`)
                .join("")}
            </tbody>
          </table>
          <p style="margin-top: 40px; color: #94A3B8; text-align: center;">
            Reporte generado el ${new Date().toLocaleDateString("es-CO")} — Crédito Libre
          </p>
        </body>
        </html>
      `;

      const blob = new Blob([htmlContent], { type: "text/html" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `historial-crediticio-${userProfile.name.replace(/\s/g, "-")}.html`;
      document.body.appendChild(a);
      a.click();

      setTimeout(() => {
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }, 100);

      alert("Archivo descargado. Ábrelo en tu navegador y usa 'Imprimir → Guardar como PDF'.");
    } catch (error) {
      console.error("Error downloading credit history:", error);
      alert("Error al descargar el historial. Por favor intenta nuevamente.");
    } finally {
      setDownloading(false);
    }
  }, [userProfile, allCreditHistory]);

  const getVariationColor = useCallback((variation: number) => {
    if (variation > 0) return "#22C55E";
    if (variation < 0) return "#EF4444";
    return "#64748B";
  }, []);

  const getVariationSymbol = useCallback((variation: number) => {
    if (variation > 0) return "+";
    return "";
  }, []);

  const scoreLevelInfo = userProfile ? getScoreLevel(userProfile.score) : null;

  useEffect(() => {
    loadUserData();
  }, [loadUserData]);

  return {
    userProfile,
    creditBreakdown,
    creditHistory,
    loading,
    error,
    downloading,
    selectedPeriod,
    setSelectedPeriod,
    handlePeriodChange,
    handleDownload,
    scoreLevelInfo,
    getVariationColor,
    getVariationSymbol,
    formatCurrency,
  };
}
