import { fetcher } from "@/shared/services/https";

export const CATEGORY_OPTIONS: Record<string, string> = {
  SMARTPHONE: "Smartphone",
  LAPTOP: "Laptop",
  TABLET: "Tablet",
  SMARTWATCH: "Smartwatch",
  HEADPHONES: "Audífonos",
  GAMING_CONSOLE: "Consola",
  CAMERA: "Cámara",
  ACCESSORY: "Accesorio",
  OTHER: "Otro",
};

export interface CompanyProduct {
  id: string;
  name: string;
  brand: string;
  category: string;
  description: string | null;
  price: number;
  currency: string;
  isAvailable: boolean;
  imageUrl: string | null;
  sku: string | null;
  companyId: string | null;
  createdAt: string;
  updatedAt: string;
  company: { id: string; name: string } | null;
}

export interface CreateProductPayload {
  name: string;
  brand: string;
  category: string;
  price: number;
  description?: string;
  imageUrl?: string;
  sku?: string;
}

export const getCompanyProducts = (): Promise<CompanyProduct[]> =>
  fetcher<CompanyProduct[]>("/api/products/admin/all");

export const createCompanyProduct = (data: CreateProductPayload): Promise<CompanyProduct> =>
  fetcher<CompanyProduct>("/api/products", {
    method: "POST",
    body: JSON.stringify(data),
  });