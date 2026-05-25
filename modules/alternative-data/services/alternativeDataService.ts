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
    if (obj.data && typeof obj.data === "object" && !Array.isArray(obj.data)) return obj.data as T;
  }
  return raw as T;
}

// --- Pagos de Servicios (agua, luz, gas, teléfono) ---

export type ServiceType = "WATER" | "ELECTRICITY" | "GAS" | "PHONE" | "MOBILE" | "INTERNET" | "TV";

export interface ServicePayment {
  id: string;
  alternativeDataId: string;
  serviceType: ServiceType;
  providerName: string;
  billingPeriod: string;
  amountDue: number;
  amountPaid?: number | null;
  dueDate: string;
  paidDate?: string | null;
  isPaid: boolean;
  daysLate: number;
  createdAt: string;
}

export interface RegisterServicePayload {
  serviceType: ServiceType;
  providerName: string;
  billingPeriod: string;
  amountDue: number;
  amountPaid?: number;
  dueDate: string;
  paidDate?: string;
  isPaid: boolean;
  daysLate?: number;
}

export const registerServicePayment = async (
  userId: string,
  payload: RegisterServicePayload
): Promise<ServicePayment> =>
  toObject<ServicePayment>(await fetcher<unknown>(`/api/users/${userId}/services`, {
    method: "POST",
    body: JSON.stringify(payload),
  }));

export const getServicePayments = async (userId: string): Promise<ServicePayment[]> =>
  toArray<ServicePayment>(await fetcher<unknown>(`/api/users/${userId}/services`));

// --- Redes Sociales ---

export type SocialPlatform = "FACEBOOK" | "INSTAGRAM" | "TWITTER" | "LINKEDIN" | "TIKTOK" | "WHATSAPP";

export interface SocialData {
  id: string;
  alternativeDataId: string;
  platform: SocialPlatform;
  profileUrl?: string | null;
  accountAge?: number | null;
  followersCount?: number | null;
  followingCount?: number | null;
  postsCount?: number | null;
  isVerified: boolean;
  lastActivityDate?: string | null;
  createdAt: string;
}

export interface RegisterSocialPayload {
  platform: SocialPlatform;
  profileUrl?: string;
  accountAge?: number;
  followersCount?: number;
  followingCount?: number;
  postsCount?: number;
  isVerified?: boolean;
  lastActivityDate?: string;
}

export const registerSocialData = async (
  userId: string,
  payload: RegisterSocialPayload
): Promise<SocialData> =>
  toObject<SocialData>(await fetcher<unknown>(`/api/users/${userId}/social`, {
    method: "POST",
    body: JSON.stringify(payload),
  }));

export const getSocialData = async (userId: string): Promise<SocialData[]> =>
  toArray<SocialData>(await fetcher<unknown>(`/api/users/${userId}/social`));

// --- Compras en Plataformas Digitales ---

export interface Purchase {
  id: string;
  alternativeDataId: string;
  platform: string;
  category: string;
  amount: number;
  currency: string;
  purchaseDate: string;
  isCompleted: boolean;
  hasReturn: boolean;
  paymentMethod?: string | null;
  createdAt: string;
}

export interface RegisterPurchasePayload {
  platform: string;
  category: string;
  amount: number;
  purchaseDate: string;
  currency?: string;
  isCompleted?: boolean;
  hasReturn?: boolean;
  paymentMethod?: string;
}

export const registerPurchase = async (
  userId: string,
  payload: RegisterPurchasePayload
): Promise<Purchase> =>
  toObject<Purchase>(await fetcher<unknown>(`/api/users/${userId}/purchases`, {
    method: "POST",
    body: JSON.stringify(payload),
  }));

export const getPurchases = async (userId: string): Promise<Purchase[]> =>
  toArray<Purchase>(await fetcher<unknown>(`/api/users/${userId}/purchases`));

// --- Datos del Dispositivo Móvil ---

export interface DeviceData {
  id: string;
  alternativeDataId: string;
  deviceModel?: string | null;
  operatingSystem?: string | null;
  osVersion?: string | null;
  appInstallCount?: number | null;
  storageUsed?: number | null;
  batteryHealth?: number | null;
  accountAge?: number | null;
  carrierName?: string | null;
  hasMobileBanking: boolean;
  avgMonthlyRecharge?: number | null;
  collectedAt: string;
}

export interface RegisterDevicePayload {
  deviceModel?: string;
  operatingSystem?: string;
  osVersion?: string;
  appInstallCount?: number;
  storageUsed?: number;
  batteryHealth?: number;
  accountAge?: number;
  carrierName?: string;
  hasMobileBanking?: boolean;
  avgMonthlyRecharge?: number;
}

export const registerDevice = async (
  userId: string,
  payload: RegisterDevicePayload
): Promise<DeviceData> =>
  toObject<DeviceData>(await fetcher<unknown>(`/api/users/${userId}/device`, {
    method: "POST",
    body: JSON.stringify(payload),
  }));

export const getDeviceData = async (userId: string): Promise<DeviceData | null> => {
  const arr = toArray<DeviceData>(await fetcher<unknown>(`/api/users/${userId}/device`));
  return arr.length > 0 ? (arr[0] ?? null) : null;
};
