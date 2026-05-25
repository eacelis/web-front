import { fetcher } from "@/shared/services/https";

export interface Application {
  id: string;
  userId: string;
  techProductId: string;
  requestedAmount: number;
  installments: number;
  status: "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED";
  rejectionReason?: string | null;
  reviewedAt?: string | null;
  createdAt: string;
  user?: {
    id: string;
    email?: string;
    firstName?: string;
    lastName?: string;
    documentNumber?: string;
  };
  techProduct?: {
    id: string;
    name: string;
    companyId?: string;
  };
  loan?: any;
}

export interface CreateApplicationData {
  userId: string;
  techProductId: string;
  installments: number;
}

export const applyForCredit = async (data: CreateApplicationData): Promise<Application> => {
  return fetcher<Application>("/api/credit-applications", {
    method: "POST",
    body: JSON.stringify(data),
  });
};

export const getUserApplications = async (userId: string): Promise<Application[]> => {
  return fetcher<Application[]>(`/api/credit-applications/user/${userId}`);
};

export const getCompanyApplications = async (companyId: string): Promise<Application[]> => {
  return fetcher<Application[]>(`/api/credit-applications/company/${companyId}`);
};

export const approveApplication = async (applicationId: string): Promise<Application> => {
  return fetcher<Application>(`/api/credit-applications/${applicationId}/approve`, {
    method: "POST",
  });
};

export const rejectApplication = async (applicationId: string, reason?: string): Promise<Application> => {
  return fetcher<Application>(`/api/credit-applications/${applicationId}/reject`, {
    method: "POST",
    body: JSON.stringify({ reason: reason || "" }),
  });
};
