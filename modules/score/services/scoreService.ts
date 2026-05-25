import { fetcher } from "@/shared/services/https";

export interface Score {
  id: string;
  userId: string;
  value: number;
  level: string;
  calculatedAt: string;
}

export interface ScoreHistoryEntry {
  id: string;
  value: number;
  level: string;
  calculatedAt: string;
}

export const calculateScore = async (userId: string): Promise<Score> => {
  return fetcher<Score>(`/api/users/${userId}/score`, { method: "POST" });
};

export const getActiveScore = async (userId: string): Promise<Score> => {
  return fetcher<Score>(`/api/users/${userId}/score`);
};

export const getScoreHistory = async (userId: string): Promise<ScoreHistoryEntry[]> => {
  return fetcher<ScoreHistoryEntry[]>(`/api/users/${userId}/score/history`);
};
