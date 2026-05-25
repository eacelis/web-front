import { fetcher } from "@/shared/services/https";

export interface AdminProduct {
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

export const listAdminProducts = (): Promise<AdminProduct[]> =>
  fetcher<AdminProduct[]>("/api/products/admin/all");

export const updateProduct = (id: string, data: Partial<Pick<AdminProduct, "name" | "brand" | "description" | "price" | "imageUrl" | "isAvailable">>) =>
  fetcher<AdminProduct>(`/api/products/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const deleteProduct = (id: string): Promise<AdminProduct> =>
  fetcher<AdminProduct>(`/api/products/${id}`, {
    method: "DELETE",
  });