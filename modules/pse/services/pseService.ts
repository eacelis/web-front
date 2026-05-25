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

export interface PseBank {
  code: string;
  name: string;
  logoUrl?: string;
}

export type PsePaymentStatus = "PENDING" | "APPROVED" | "DECLINED" | "FAILED";

export interface PsePayment {
  id: string;
  userId: string;
  loanId?: string;
  amount: number;
  currency: string;
  status: PsePaymentStatus;
  transactionUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePsePaymentPayload {
  loanId: string;
  installmentId: string;
  amount: number;
  bankCode: string;
  description?: string;
}

export const getPseBanks = async (): Promise<PseBank[]> =>
  toArray<PseBank>(await fetcher<unknown>("/api/pse/banks"));

export const createPsePayment = async (payload: CreatePsePaymentPayload): Promise<PsePayment> =>
  toObject<PsePayment>(await fetcher<unknown>("/api/pse/payments", {
    method: "POST",
    body: JSON.stringify(payload),
  }));

export const getPsePayments = async (): Promise<PsePayment[]> =>
  toArray<PsePayment>(await fetcher<unknown>("/api/pse/payments"));

export const getPsePaymentStatus = async (paymentId: string): Promise<PsePayment> =>
  toObject<PsePayment>(await fetcher<unknown>(`/api/pse/payments/${paymentId}`));
