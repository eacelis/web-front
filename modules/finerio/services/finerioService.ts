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

export interface FinerioBank {
  id: string;
  name: string;
  code: string;
  logoUrl?: string;
}

export interface FinerioCredential {
  id: string;
  userId: string;
  bankId: string;
  status: "ACTIVE" | "PENDING" | "INVALID" | "REQUIRES_OTP";
  createdAt: string;
}

export interface FinerioCredentialStatus {
  credentialId: string;
  status: "ACTIVE" | "PENDING" | "INVALID" | "REQUIRES_OTP";
  message?: string;
  requiresOtp?: boolean;
}

export interface FinerioAccount {
  id: string;
  name: string;
  type: string;
  balance: number;
  currency: string;
}

export interface FinerioTransaction {
  id: string;
  accountId: string;
  description: string;
  amount: number;
  date: string;
  type: "DEBIT" | "CREDIT";
  category?: string;
}

export interface ConnectFinerioPayload {
  bankId: string;
  username: string;
  password: string;
  otp?: string;
}

export const FALLBACK_BANKS: FinerioBank[] = [
  { id: "bancolombia", name: "Bancolombia", code: "bancolombia" },
  { id: "davivienda", name: "Davivienda", code: "davivienda" },
  { id: "bbva", name: "BBVA Colombia", code: "bbva" },
  { id: "bogota", name: "Banco de Bogotá", code: "bogota" },
  { id: "occidente", name: "Banco de Occidente", code: "occidente" },
  { id: "popular", name: "Banco Popular", code: "popular" },
  { id: "avvillas", name: "AV Villas", code: "avvillas" },
  { id: "itau", name: "Banco Itaú Colombia", code: "itau" },
  { id: "caja_social", name: "Banco Caja Social", code: "caja_social" },
  { id: "colpatria", name: "Colpatria", code: "colpatria" },
];

export const getFinerioBanks = async (): Promise<FinerioBank[]> => {
  try {
    const result = toArray<FinerioBank>(await fetcher<unknown>("/api/finerio/banks"));
    return result.length > 0 ? result : FALLBACK_BANKS;
  } catch {
    return FALLBACK_BANKS;
  }
};

export const connectFinerioCredential = async (payload: ConnectFinerioPayload): Promise<FinerioCredential> => {
  const raw = await fetcher<unknown>("/api/finerio/credentials", {
    method: "POST",
    body: JSON.stringify({
      bankId:   payload.bankId,
      username: payload.username,
      password: payload.password,
      ...(payload.otp ? { otp: payload.otp } : {}),
    }),
  });
  const src = toObject<Record<string, unknown>>(raw);
  return {
    id:        String(src.id ?? src.credentialId ?? src.credential_id ?? ""),
    userId:    String(src.userId ?? src.user_id ?? ""),
    bankId:    String(src.bankId ?? src.bank_id ?? payload.bankId),
    status:    (src.status as FinerioCredential["status"]) ?? "PENDING",
    createdAt: String(src.createdAt ?? src.created_at ?? new Date().toISOString()),
  };
};

export const getFinerioCredentialStatus = async (credentialId: string): Promise<FinerioCredentialStatus> =>
  toObject<FinerioCredentialStatus>(await fetcher<unknown>(`/api/finerio/credentials/${credentialId}/status`));

export const syncFinerioAccounts = async (credentialId: string): Promise<FinerioAccount[]> =>
  toArray<FinerioAccount>(await fetcher<unknown>(`/api/finerio/credentials/${credentialId}/sync-accounts`, {
    method: "POST",
  }));

export const syncFinerioTransactions = (credentialId: string): Promise<void> =>
  fetcher<void>(`/api/finerio/credentials/${credentialId}/sync-transactions`, {
    method: "POST",
  });

export const getFinerioTransactions = async (): Promise<FinerioTransaction[]> =>
  toArray<FinerioTransaction>(await fetcher<unknown>("/api/finerio/transactions"));

export const deleteFinerioCredential = (credentialId: string): Promise<void> =>
  fetcher<void>(`/api/finerio/credentials/${credentialId}`, {
    method: "DELETE",
  });
