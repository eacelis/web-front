import { fetcher } from "@/shared/services/https";

export type DocumentStatus = "verified" | "processing" | "error";

export interface DocumentItem {
  id: string;
  name: string;
  sizeBytes: number;
  status: DocumentStatus;
  createdAt: string; // ISO
}

/**
 * Lista los documentos del usuario.
 *
 * Backend esperado (NestJS): GET /api/documents/user/:userId
 */
export const getUserDocuments = async (userId: string): Promise<DocumentItem[]> => {
  return fetcher<DocumentItem[]>(`/api/documents/user/${userId}`);
};
