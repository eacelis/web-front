import { fetcher } from "@/shared/services/https";

export interface EmpresaItem {
  id: string;
  name: string;
  nit: string;
  email: string;
  contactName: string;
  phone: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  productCount: number;
  productValue: number;
}

export interface EmpresasResponse {
  companies: EmpresaItem[];
  totalCompanies: number;
  activeCompanies: number;
  totalProductValue: number;
}

export const listEmpresas = (): Promise<EmpresasResponse> =>
  fetcher<EmpresasResponse>("/api/admin/empresas");

export const toggleCompanyActive = (id: string): Promise<{ id: string; email: string; name: string; isActive: boolean }> =>
  fetcher<{ id: string; email: string; name: string; isActive: boolean }>(`/api/admin/companies/${id}/toggle-active`, {
    method: "PATCH",
  });