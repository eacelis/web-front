import { fetcher } from "@/shared/services/https";

export interface BelvoWidgetToken {
  access: string;
}

export interface BelvoLink {
  id: string;
  institution: string;
  status: "valid" | "invalid" | "unconfirmed" | "token_required";
  createdAt: string;
}

export interface BelvoSyncResult {
  accountsSaved: number;
  transactionsSaved: number;
  score: { score: number; scoreCategory: string };
}

// POST /api/belvo/widget-token
export const getBelvoWidgetToken = async (): Promise<BelvoWidgetToken> => {
  const raw = await fetcher<unknown>("/api/belvo/widget-token", { method: "POST" });
  const obj = raw as Record<string, unknown>;
  const access = String(obj.access ?? obj.token ?? obj.access_token ?? "");
  return { access };
};

// POST /api/belvo/sync-link — llamar justo después de que el widget conecta el banco
export const syncBelvoLink = async (linkId: string, institution: string): Promise<BelvoSyncResult> => {
  const raw = await fetcher<unknown>("/api/belvo/sync-link", {
    method: "POST",
    body: JSON.stringify({ linkId, institution }),
  });
  const obj = raw as Record<string, unknown>;
  return {
    accountsSaved:     Number(obj.accountsSaved ?? 0),
    transactionsSaved: Number(obj.transactionsSaved ?? 0),
    score: (obj.score as BelvoSyncResult["score"]) ?? { score: 0, scoreCategory: "" },
  };
};
