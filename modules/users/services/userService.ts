// modules/user-profile/services/userService.ts

import usersData from "@/data/users.json";
import { fetcher } from "@/shared/services/https";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  score: number;
  scoreLevel: "Excelente" | "Muy Bueno" | "Bueno" | "Regular" | "Mejorable";
  scorePercentile: number;
  totalIncome: number;
  savings: number;
  expenses: number;
  incomeVariation: number;
  savingsVariation: number;
  expensesVariation: number;
  lastUpdate: string;
}

type BaseUserProfile = Omit<UserProfile, "id" | "name" | "email" | "avatar">;

export interface CreditBreakdown {
  paymentHistory: {
    percentage: number;
    label: string;
    status: "Excelente" | "Bueno" | "Regular" | "Malo";
    color?: string;
  };
  creditUsage: {
    percentage: number;
    label: string;
    status: "Excelente" | "Bueno" | "Regular" | "Malo";
    color?: string;
  };
  accountAge: {
    years: number;
    label: string;
    status: "Excelente" | "Bueno" | "Regular" | "Malo";
    color?: string;
  };
}

export interface CreditHistory {
  dates: string[];
  scores: number[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string | null;
  userProfile?: BaseUserProfile;
  creditBreakdown?: CreditBreakdown;
  creditHistory?: {
    week: CreditHistory;
    month: CreditHistory;
    year: CreditHistory;
  };
}

type ScoreLevelConfig = {
  label: string;
  color: string;
  description: string;
};

type UsersCatalog = {
  users: User[];
  scoreLevels: Record<string, ScoreLevelConfig>;
};

const usersCatalog = usersData as UsersCatalog;

// Obtener usuario por ID
export const getUserById = (userId: string): User | undefined => {
  return usersCatalog.users.find((user) => user.id === userId);
};

// Obtener perfil del usuario por ID
export const fetchUserProfileMock = (userId: string): Promise<UserProfile> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const user = usersCatalog.users.find((candidate) => candidate.id === userId);

      if (user && user.userProfile) {
        resolve({
          ...user.userProfile,
          id: user.id,
          name: user.name,
          email: user.email,
          avatar: user.avatar || "",
        });
      } else {
        reject(new Error("Usuario no encontrado"));
      }
    }, 500);
  });
};

// Obtener desglose crediticio por ID de usuario
export const fetchCreditBreakdownMock = (
  userId: string
): Promise<CreditBreakdown> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const user = usersCatalog.users.find((candidate) => candidate.id === userId);

      if (user && user.creditBreakdown) {
        resolve(user.creditBreakdown);
      } else {
        reject(new Error("Desglose crediticio no encontrado"));
      }
    }, 500);
  });
};

// Obtener historial crediticio por ID de usuario
export const fetchCreditHistoryMock = (
  userId: string,
  period: string = "week"
): Promise<CreditHistory> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const user = usersCatalog.users.find((candidate) => candidate.id === userId);

      if (user && user.creditHistory) {
        let history: CreditHistory;

        switch (period) {
          case "week":
            history = user.creditHistory.week;
            break;
          case "month":
            history = user.creditHistory.month;
            break;
          case "year":
            history = user.creditHistory.year;
            break;
          default:
            history = user.creditHistory.week;
        }

        resolve(history);
      } else {
        reject(new Error("Historial crediticio no encontrado"));
      }
    }, 500);
  });
};

// Descargar historial crediticio
export const downloadCreditHistoryMock = (
  userId: string,
  format: "pdf" | "csv" = "pdf"
): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const user = usersCatalog.users.find((candidate) => candidate.id === userId);

      if (!user || !user.userProfile || !user.creditHistory) {
        reject(new Error("Datos no encontrados"));
        return;
      }

      const profile = user.userProfile;
      const history = user.creditHistory.week;

      if (format === "csv") {
        let csvContent = "Historial Crediticio\n\n";
        csvContent += `Usuario,${user.name}\n`;
        csvContent += `Email,${user.email}\n`;
        csvContent += `Score Actual,${profile.score}\n`;
        csvContent += `Nivel,${profile.scoreLevel}\n`;
        csvContent += `Percentil,${profile.scorePercentile}%\n`;
        csvContent += `Fecha Generacion,${new Date().toLocaleDateString("es-MX")}\n\n`;

        csvContent += "Evolucion del Score (Ultima semana)\n";
        csvContent += "Fecha,Score\n";
        history.dates.forEach((date: string, index: number) => {
          csvContent += `${date},${history.scores[index]}\n`;
        });

        const blob = new Blob(["\uFEFF" + csvContent], {
          type: "text/csv;charset=utf-8;",
        });
        resolve(blob);
      } else {
        const htmlContent = `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="UTF-8">
            <title>Historial Crediticio - ${user.name}</title>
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
            <p><strong>Usuario:</strong> ${user.name}</p>
            <p><strong>Email:</strong> ${user.email}</p>
            <p><strong>Score actual:</strong> <span class="score">${profile.score}</span></p>
            <p><strong>Nivel:</strong> ${profile.scoreLevel}</p>
            <p><strong>Percentil:</strong> ${profile.scorePercentile}%</p>
            <h2>Evolucion del Score (Ultima semana)</h2>
            <table>
              <thead><tr><th>Fecha</th><th>Score</th></tr></thead>
              <tbody>
                ${history.dates
                  .map(
                    (date, i) => `<tr><td>${date}</td><td>${history.scores[i]}</td></tr>`
                  )
                  .join("")}
              </tbody>
            </table>
            <p style="margin-top: 40px; color: #94A3B8; text-align: center;">Copyright 2024 Credito Libre - Reporte generado automaticamente</p>
          </body>
          </html>
        `;
        const blob = new Blob([htmlContent], { type: "text/html" });
        resolve(blob);
      }
    }, 500);
  });
};

// Obtener niveles de score
export const getScoreLevel = (score: number) => {
  const scoreLevels = usersCatalog.scoreLevels;

  if (score >= 800) {
    return {
      label: "Excelente",
      color: "#22C55E",
      bgColor: "#22C55E20",
      lightColor: "#DCFCE7",
      description: scoreLevels["800-850"].description,
    };
  }

  if (score >= 700) {
    return {
      label: "Muy Bueno",
      color: "#22C55E",
      bgColor: "#22C55E20",
      lightColor: "#DCFCE7",
      description: scoreLevels["700-799"].description,
    };
  }

  if (score >= 600) {
    return {
      label: "Bueno",
      color: "#F59E0B",
      bgColor: "#F59E0B20",
      lightColor: "#FEF3C7",
      description: scoreLevels["600-699"].description,
    };
  }

  if (score >= 500) {
    return {
      label: "Regular",
      color: "#F97316",
      bgColor: "#F9731620",
      lightColor: "#FFEDD5",
      description: scoreLevels["500-599"].description,
    };
  }

  return {
    label: "Mejorable",
    color: "#EF4444",
    bgColor: "#EF444420",
    lightColor: "#FEE2E2",
    description: scoreLevels["300-499"].description,
  };
};

// ============== FUNCIONES REALES CON API ==============

// Tipos del backend
interface BackendUser {
  id: string;
  email: string;
  firstName?: string | null;
  lastName?: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  country: string;
  isActive: boolean;
  createdAt: string;
}

interface BackendCreditScore {
  id: string;
  score: number;
  scoreCategory: string; // VERY_LOW | LOW | MEDIUM | GOOD | EXCELLENT
  servicePaymentScore: number;
  socialMediaScore: number;
  purchaseHistoryScore: number;
  deviceDataScore: number;
  bankingScore: number;
  calculatedAt: string;
  isActive: boolean;
}

// Mappers
const toScoreLevel = (score: number): UserProfile["scoreLevel"] => {
  if (score >= 800) return "Excelente";
  if (score >= 700) return "Muy Bueno";
  if (score >= 600) return "Bueno";
  if (score >= 500) return "Regular";
  return "Mejorable";
};

const toScoreStatus = (value: number, max: number): "Excelente" | "Bueno" | "Regular" | "Malo" => {
  const pct = value / max;
  if (pct >= 0.8) return "Excelente";
  if (pct >= 0.6) return "Bueno";
  if (pct >= 0.35) return "Regular";
  return "Malo";
};

// Max teóricos de cada sub-score según el modelo logístico del backend
const SERVICE_MAX = 300;
const PURCHASE_MAX = 90;
const DEVICE_MAX = 130;

export interface UpdateUserData {
  firstName?: string;
  lastName?: string;
  phone?: string;
  address?: string;
  city?: string;
}

export interface FinancialSummary {
  totalIncome: number;
  savings: number;
  expenses: number;
  incomeVariation: number;
  savingsVariation: number;
  expensesVariation: number;
}

const fetchFinancialSummary = async (userId: string): Promise<FinancialSummary> => {
  const res = await fetcher<{ data: FinancialSummary }>(`/api/users/${userId}/financial-summary`).catch(() => null);
  return res?.data ?? { totalIncome: 0, savings: 0, expenses: 0, incomeVariation: 0, savingsVariation: 0, expensesVariation: 0 };
};

export const fetchUserAndScoreFromAPI = async (
  userId: string
): Promise<{ userProfile: UserProfile; creditBreakdown: CreditBreakdown }> => {
  const [userRes, scoreRes, finSummary] = await Promise.all([
    fetcher<{ data: BackendUser }>(`/api/users/${userId}`),
    fetcher<{ data: BackendCreditScore }>(`/api/users/${userId}/score`).catch(() => null),
    fetchFinancialSummary(userId),
  ]);
  const { data: user } = userRes;
  const creditScore = scoreRes?.data ?? null;

  // Si el usuario aún no tiene score calculado, usamos valores por defecto para que el dashboard cargue.
  const effectiveScore: BackendCreditScore =
    creditScore ?? {
      id: "default",
      score: 0,
      scoreCategory: "MEDIUM",
      servicePaymentScore: 0,
      socialMediaScore: 0,
      purchaseHistoryScore: 0,
      deviceDataScore: 0,
      bankingScore: 0,
      calculatedAt: new Date().toISOString(),
      isActive: true,
    };

  const paymentPct = Math.min(100, Math.round((effectiveScore.servicePaymentScore / SERVICE_MAX) * 100));
  const usagePct   = Math.min(100, Math.round((effectiveScore.purchaseHistoryScore / PURCHASE_MAX) * 100));
  const devicePct  = Math.min(100, Math.round((effectiveScore.deviceDataScore / DEVICE_MAX) * 100));

  const userProfile: UserProfile = {
    id: user.id,
    name: [user.firstName, user.lastName].filter(Boolean).join(" ") || "Usuario",
    email: user.email,
    avatar: "",
    score: effectiveScore.score,
    scoreLevel: toScoreLevel(effectiveScore.score),
    scorePercentile: Math.min(100, Math.round((effectiveScore.score - 300) / 5.5)),
    totalIncome: finSummary.totalIncome,
    savings: finSummary.savings,
    expenses: finSummary.expenses,
    incomeVariation: finSummary.incomeVariation,
    savingsVariation: finSummary.savingsVariation,
    expensesVariation: finSummary.expensesVariation,
    lastUpdate: new Date(effectiveScore.calculatedAt).toLocaleDateString("es-CO", {
      month: "short",
      year: "numeric",
    }),
  };

  const creditBreakdown: CreditBreakdown = {
    paymentHistory: {
      percentage: paymentPct,
      label: "Historial de pagos de servicios",
      status: toScoreStatus(effectiveScore.servicePaymentScore, SERVICE_MAX),
    },
    creditUsage: {
      percentage: usagePct,
      label: "Comportamiento de compras",
      status: toScoreStatus(effectiveScore.purchaseHistoryScore, PURCHASE_MAX),
    },
    accountAge: {
      years: Math.round((devicePct / 100) * 5 * 10) / 10,
      label: "Actividad en dispositivo",
      status: toScoreStatus(effectiveScore.deviceDataScore, DEVICE_MAX),
    },
  };

  return { userProfile, creditBreakdown };
};

export const fetchScoreHistoryFromAPI = async (
  userId: string
): Promise<NonNullable<User["creditHistory"]>> => {
  const fallback: BackendCreditScore[] = [
    {
      id: "default",
      score: 0,
      scoreCategory: "MEDIUM",
      servicePaymentScore: 0,
      socialMediaScore: 0,
      purchaseHistoryScore: 0,
      deviceDataScore: 0,
      bankingScore: 0,
      calculatedAt: new Date().toISOString(),
      isActive: true,
    },
  ];

  // El backend debería devolver un arreglo, pero a veces puede devolver { data: [] } o null.
  const raw = await fetcher<unknown>(`/api/users/${userId}/score/history`).catch(() => fallback);
  const history = Array.isArray(raw)
    ? (raw as BackendCreditScore[])
    : raw && typeof raw === "object" && "data" in (raw as Record<string, unknown>) && Array.isArray((raw as any).data)
      ? ((raw as any).data as BackendCreditScore[])
      : fallback;

  const sorted = [...history].sort(
    (a, b) => new Date(a.calculatedAt).getTime() - new Date(b.calculatedAt).getTime()
  );

  const now = Date.now();
  const MS_DAY = 86_400_000;

  const filter = (days: number) =>
    sorted.filter((h) => now - new Date(h.calculatedAt).getTime() <= days * MS_DAY);

  const toHistory = (records: BackendCreditScore[], fmt: Intl.DateTimeFormatOptions): CreditHistory => {
    const src = records.length > 0 ? records : sorted.slice(-1);
    return {
      dates: src.map((h) => new Date(h.calculatedAt).toLocaleDateString("es-CO", fmt)),
      scores: src.map((h) => h.score),
    };
  };

  return {
    week:  toHistory(filter(7),   { weekday: "short" }),
    month: toHistory(filter(30),  { month: "short", day: "numeric" }),
    year:  toHistory(filter(365), { month: "short" }),
  };
};

export const updateUserProfileFromAPI = async (
  userId: string,
  data: UpdateUserData
): Promise<BackendUser> => {
  const res = await fetcher<{ data: BackendUser }>(`/api/users/${userId}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
  return res.data;
};

export const changePassword = async (
  userId: string,
  data: { currentPassword: string; newPassword: string }
): Promise<void> => {
  return fetcher<void>(`/api/users/${userId}/password`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
};

export const deactivateAccount = async (userId: string): Promise<void> => {
  return fetcher<void>(`/api/users/${userId}/deactivate`, {
    method: "PATCH",
  });
};

// Mantenida por compatibilidad — usa fetchUserAndScoreFromAPI en su lugar
export const fetchUserProfileFromAPI = async (userId: string): Promise<BackendUser> => {
  const res = await fetcher<{ data: BackendUser }>(`/api/users/${userId}`);
  return res.data;
};

// Formatear moneda
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};
