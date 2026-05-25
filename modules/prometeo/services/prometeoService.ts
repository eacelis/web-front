import { fetcher } from "@/shared/services/https";

function toArray<T>(raw: unknown): T[] {
  if (Array.isArray(raw)) return raw as T[];
  if (raw && typeof raw === "object") {
    const obj = raw as Record<string, unknown>;
    if (Array.isArray(obj.data)) return obj.data as T[];
    if (Array.isArray(obj.items)) return obj.items as T[];
    if (Array.isArray(obj.results)) return obj.results as T[];
  }
  return [];
}

function toObject<T>(raw: unknown): T {
  if (raw && typeof raw === "object") {
    const obj = raw as Record<string, unknown>;
    if (obj.data && typeof obj.data === "object") return obj.data as T;
  }
  return raw as T;
}

export interface PrometeoProvider {
  code: string;
  name: string;
  country: string;
  logoUrl?: string;
}

export interface PrometeoSession {
  sessionId: string;
  userId: string;
  providerCode: string;
  status: "LOGGED_IN" | "LOGGED_OUT" | "WRONG_CREDENTIALS" | "SELECT_CLIENT" | "OTP_NEEDED";
  createdAt: string;
}

export interface PrometeoAccount {
  id: string;
  number: string;
  name: string;
  currency: string;
  balance: number;
  type: string;
}

export interface PrometeoTransaction {
  id: string;
  accountId: string;
  date: string;
  detail: string;
  debit: number;
  credit: number;
  currency: string;
}

export interface ConnectPrometeoPayload {
  providerCode: string;
  username: string;
  password: string;
  otp?: string;
}

export const FALLBACK_PROVIDERS: PrometeoProvider[] = [
  { code: "bancolombia", name: "Bancolombia", country: "CO" },
  { code: "davivienda", name: "Davivienda", country: "CO" },
  { code: "bbva_co", name: "BBVA Colombia", country: "CO" },
  { code: "bogota", name: "Banco de Bogotá", country: "CO" },
  { code: "occidente", name: "Banco de Occidente", country: "CO" },
  { code: "popular", name: "Banco Popular", country: "CO" },
  { code: "avvillas", name: "AV Villas", country: "CO" },
  { code: "itau_co", name: "Banco Itaú Colombia", country: "CO" },
  { code: "caja_social", name: "Banco Caja Social", country: "CO" },
  { code: "colpatria", name: "Colpatria", country: "CO" },
  { code: "nequi", name: "Nequi", country: "CO" },
];

export const getPrometeoProviders = async (): Promise<PrometeoProvider[]> => {
  try {
    const result = toArray<PrometeoProvider>(await fetcher<unknown>("/api/prometeo/providers"));
    return result.length > 0 ? result : FALLBACK_PROVIDERS;
  } catch {
    return FALLBACK_PROVIDERS;
  }
};

export const connectPrometeo = async (payload: ConnectPrometeoPayload): Promise<PrometeoSession> => {
  const raw = await fetcher<unknown>("/api/prometeo/connect", {
    method: "POST",
    body: JSON.stringify({
      provider: payload.providerCode,
      username: payload.username,
      password: payload.password,
      ...(payload.otp ? { otp: payload.otp } : {}),
    }),
  });
  const src = toObject<Record<string, unknown>>(raw);
  return {
    sessionId: String(src.sessionId ?? src.id ?? src.session_id ?? ""),
    userId:    String(src.userId   ?? src.user_id ?? ""),
    providerCode: String(src.providerCode ?? src.provider ?? payload.providerCode),
    status:    (src.status as PrometeoSession["status"]) ?? "LOGGED_IN",
    createdAt: String(src.createdAt ?? src.created_at ?? new Date().toISOString()),
  };
};

export const syncPrometeoTransactions = (sessionId: string, accountNumber: string, currency = "COP"): Promise<void> =>
  fetcher<void>(`/api/prometeo/sessions/${sessionId}/sync-transactions`, {
    method: "POST",
    body: JSON.stringify({ accountNumber, currency }),
  });

export const getPrometeoTransactions = async (): Promise<PrometeoTransaction[]> =>
  toArray<PrometeoTransaction>(await fetcher<unknown>("/api/prometeo/transactions"));

export const getPrometeoAccounts = async (): Promise<PrometeoAccount[]> =>
  toArray<PrometeoAccount>(await fetcher<unknown>("/api/prometeo/accounts"));
