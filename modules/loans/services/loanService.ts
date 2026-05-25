import { fetcher } from "@/shared/services/https";

export interface Loan {
  id: string;
  userId: string;
  productId: string;
  amount: number;
  interestRate: number;
  status: string;
  createdAt: string;
}

export interface Installment {
  id: string;
  loanId: string;
  number: number;
  amount: number;
  dueDate: string;
  paidAt: string | null;
  status: "pending" | "paid" | "overdue";
}

export const getUserLoans = async (userId: string): Promise<Loan[]> => {
  return fetcher<Loan[]>(`/api/loans/user/${userId}`);
};

export const getLoanInstallments = async (loanId: string): Promise<Installment[]> => {
  return fetcher<Installment[]>(`/api/loans/${loanId}/installments`);
};

export const payInstallment = async (
  installmentId: string,
  data: { amount: number; paymentMethod: string; reference?: string; notes?: string }
): Promise<Installment> => {
  return fetcher<Installment>(`/api/loans/installments/${installmentId}/pay`, {
    method: "POST",
    body: JSON.stringify(data),
  });
};
