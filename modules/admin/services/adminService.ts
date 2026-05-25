import { fetcher } from "@/shared/services/https";

export interface DashboardStats {
  clients: number;
  companies: number;
  activeClients: number;
  activeCompanies: number;
}

export interface PaginatedUsers {
  data: AdminUser[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: "cliente" | "empresa";
  isActive: boolean;
  createdAt: string;
  nit?: string;
  contactName?: string;
}

export const getDashboardStats = (): Promise<DashboardStats> =>
  fetcher<DashboardStats>("/api/admin/stats");

export const listClients = (page = 1, pageSize = 20, search?: string): Promise<PaginatedUsers> => {
  const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
  if (search) params.set("search", search);
  return fetcher<PaginatedUsers>(`/api/admin/stats/clients?${params.toString()}`);
};

export const listCompanies = (page = 1, pageSize = 20, search?: string): Promise<PaginatedUsers> => {
  const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
  if (search) params.set("search", search);
  return fetcher<PaginatedUsers>(`/api/admin/stats/companies?${params.toString()}`);
};

export const toggleUserActive = (id: string): Promise<{ id: string; email: string; isActive: boolean }> =>
  fetcher<{ id: string; email: string; isActive: boolean }>(`/api/admin/users/${id}/toggle-active`, {
    method: "PATCH",
  });

export const toggleCompanyActive = (id: string): Promise<{ id: string; email: string; name: string; isActive: boolean }> =>
  fetcher<{ id: string; email: string; name: string; isActive: boolean }>(`/api/admin/companies/${id}/toggle-active`, {
    method: "PATCH",
  });

export interface AdminProfile {
  id: string;
  email: string;
  name: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export const getAdminProfile = (id: string): Promise<AdminProfile> =>
  fetcher<AdminProfile>(`/api/admin/auth/profile/${id}`);

export const changeAdminPassword = (id: string, currentPassword: string, newPassword: string): Promise<{ message: string }> =>
  fetcher<{ message: string }>(`/api/admin/auth/password/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ currentPassword, newPassword }),
  });

export const deleteAdminAccount = (id: string): Promise<{ message: string; id: string }> =>
  fetcher<{ message: string; id: string }>(`/api/admin/auth/account/${id}`, {
    method: "DELETE",
  });