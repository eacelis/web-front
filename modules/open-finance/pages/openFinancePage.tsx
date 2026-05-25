"use client";

import React, { useState, useCallback } from "react";
import { useUserData } from "@/modules/users/hooks/useUserData";
import { calculateScore } from "@/modules/score/services/scoreService";
import { useFinerio } from "@/modules/finerio/hooks/useFinerio";
import { usePrometeo } from "@/modules/prometeo/hooks/usePrometeo";
import { useBelvo } from "@/modules/belvo/hooks/useBelvo";
import { usePse } from "@/modules/pse/hooks/usePse";
import { useAlternativeData } from "@/modules/alternative-data/hooks/useAlternativeData";
import { ServiceType, SocialPlatform } from "@/modules/alternative-data/services/alternativeDataService";

type WebhookPanelProps = {
  userId: string;
  type: "services" | "purchases" | "social";
  onSimulate?: () => void | Promise<void>;
  loading?: boolean;
};

function WebhookPanel({ userId, type, onSimulate, loading }: WebhookPanelProps) {
  const [showWebhook, setShowWebhook] = useState(false);
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";
  const webhookUrl = `${apiBaseUrl}/api/webhooks/${type}/${userId}`;
  const isDev = process.env.NODE_ENV !== "production";

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-900">Webhook</p>
          <p className="text-xs text-slate-500">
            Conecta tu proveedor (e-commerce/servicios) para que envíe eventos a este endpoint ({type}) del usuario <span className="font-mono">{userId}</span>.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowWebhook((v) => !v)}
          className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          {showWebhook ? "Ocultar" : "Conectar"}
        </button>
      </div>

      {showWebhook && (
        <div className="mt-3 flex items-center gap-2 bg-slate-50 rounded-xl border border-slate-200 px-3 py-2">
          <code className="text-xs text-slate-700 truncate flex-1">{webhookUrl}</code>
          <button
            type="button"
            onClick={() => navigator.clipboard?.writeText(webhookUrl)}
            className="text-xs text-slate-500 hover:text-slate-700 flex-shrink-0"
            title="Copiar"
          >
            Copiar
          </button>
        </div>
      )}

      {isDev && onSimulate && (
        <div className="mt-3">
          <button
            type="button"
            onClick={onSimulate}
            disabled={!!loading}
            className="w-full px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 disabled:opacity-50"
          >
            {loading ? "Procesando…" : "Simular webhook (solo dev)"}
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Circular Score Gauge ─────────────────────────────────────────────────────

function ScoreGauge({ score, maxScore = 1000 }: { score: number; maxScore?: number }) {
  const size = 160;
  const stroke = 10;
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const pct = Math.min(score / maxScore, 1);
  const offset = circumference * (1 - pct);
  const dotAngle = (pct * 360 - 90) * (Math.PI / 180);
  const dotX = size / 2 + r * Math.cos(dotAngle);
  const dotY = size / 2 + r * Math.sin(dotAngle);

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#E2E8F0" strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r}
          fill="none"
          stroke="#22C55E"
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.6s ease" }}
        />
        {score > 0 && (
          <circle cx={dotX} cy={dotY} r={6} fill="#22C55E" />
        )}
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-3xl font-black text-slate-900">{score}</span>
        <span className="text-xs text-slate-400 font-medium">DE {maxScore} PTS</span>
      </div>
    </div>
  );
}

// ─── Score Sidebar ────────────────────────────────────────────────────────────

const LEVEL_LABEL: Record<string, { emoji: string; color: string; bg: string; text: string }> = {
  Excelente:  { emoji: "⭐", color: "#B45309", bg: "#FEF3C7", text: "Excelente" },
  "Muy Bueno":{ emoji: "⭐", color: "#22C55E", bg: "#DCFCE7", text: "Muy Bueno" },
  Bueno:      { emoji: "⭐", color: "#D97706", bg: "#FEF3C7", text: "Bueno" },
  Regular:    { emoji: "⚠️",  color: "#EA580C", bg: "#FFEDD5", text: "Regular" },
  Mejorable:  { emoji: "⚠️",  color: "#DC2626", bg: "#FEE2E2", text: "Mejorable" },
};

interface ScoreSidebarProps {
  userId: string;
}

function ScoreSidebar({ userId }: ScoreSidebarProps) {
  const { userProfile, creditBreakdown, loading, error } = useUserData({ userId });
  const [recalculating, setRecalculating] = useState(false);
  const [recalcMsg, setRecalcMsg] = useState<string | null>(null);

  const handleRecalculate = async () => {
    setRecalculating(true);
    setRecalcMsg(null);
    try {
      await calculateScore(userId);
      setRecalcMsg("Score recalculado exitosamente");
      setTimeout(() => window.location.reload(), 1200);
    } catch {
      setRecalcMsg("Error al recalcular. Intenta de nuevo.");
    } finally {
      setRecalculating(false);
    }
  };

  const score = userProfile?.score ?? 0;
  const level = userProfile?.scoreLevel ?? "Mejorable";
  const percentile = userProfile?.scorePercentile ?? 0;
  const levelInfo = LEVEL_LABEL[level] ?? LEVEL_LABEL["Mejorable"];

  const breakdownItems = creditBreakdown
    ? [
        { label: "Historial de pagos", pct: creditBreakdown.paymentHistory.percentage, status: creditBreakdown.paymentHistory.status },
        { label: "Comportamiento de compras", pct: creditBreakdown.creditUsage.percentage, status: creditBreakdown.creditUsage.status },
        { label: "Actividad bancaria", pct: Math.min(100, Math.round((creditBreakdown.accountAge.years / 5) * 100)), status: creditBreakdown.accountAge.status },
      ]
    : [];

  return (
    <aside className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex flex-col gap-5 sticky top-6">
      <h2 className="text-base font-bold text-slate-800">Tu Score Actual</h2>

      <div className="flex justify-center">
        {loading ? (
          <div className="w-40 h-40 flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <ScoreGauge score={score} />
        )}
      </div>

      {!loading && (
        <div className="flex justify-center">
          <span
            className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full"
            style={{ color: levelInfo.color, backgroundColor: levelInfo.bg }}
          >
            {levelInfo.emoji} {levelInfo.text.toUpperCase()}
          </span>
        </div>
      )}

      {!loading && (
        <p className="text-xs text-slate-500 text-center leading-relaxed">
          Tu salud financiera es mejor que el{" "}
          <span className="text-green-600 font-semibold">{percentile}%</span> de los usuarios.
        </p>
      )}

      {breakdownItems.length > 0 && (
        <div className="space-y-3">
          {breakdownItems.map((item) => (
            <div key={item.label}>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-500">{item.label}</span>
                <span className="font-semibold text-slate-700">{item.pct}%</span>
              </div>
              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${item.pct}%`,
                    background: item.pct >= 70 ? "#22C55E" : item.pct >= 40 ? "#F59E0B" : "#EF4444",
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {recalcMsg && (
        <p className={`text-xs text-center font-medium ${recalcMsg.startsWith("Error") ? "text-red-500" : "text-green-600"}`}>
          {recalcMsg}
        </p>
      )}

      <button
        onClick={handleRecalculate}
        disabled={recalculating || loading}
        className="w-full bg-green-500 hover:bg-green-600 disabled:opacity-50 text-white font-bold rounded-xl py-3 text-sm flex items-center justify-center gap-2 transition-colors"
      >
        <svg className={`w-4 h-4 ${recalculating ? "animate-spin" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
        {recalculating ? "Calculando..." : "Recalcular Score"}
      </button>
    </aside>
  );
}

// ─── Service Cards ────────────────────────────────────────────────────────────

type ServiceId = "finerio" | "prometeo" | "belvo" | "pse" | "services" | "social" | "purchases" | "device";

interface ServiceCardProps {
  id: ServiceId;
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  connected: boolean;
  blocked?: boolean;
  count?: number;
  active: boolean;
  onClick: () => void;
}

function ServiceCard({ icon, title, subtitle, connected, blocked, count, active, onClick }: ServiceCardProps) {
  return (
    <button
      onClick={blocked ? undefined : onClick}
      disabled={blocked}
      className={`flex flex-col items-center gap-3 p-5 rounded-2xl border-2 text-left transition-all w-full ${
        blocked
          ? "border-slate-100 bg-slate-50 opacity-50 cursor-not-allowed"
          : active
          ? "border-green-400 bg-green-50 shadow-md shadow-green-100"
          : connected
          ? "border-green-200 bg-green-50/50 hover:border-green-300"
          : "border-slate-100 bg-white hover:border-slate-200 hover:shadow-sm"
      }`}
    >
      <div className={`relative w-12 h-12 rounded-2xl flex items-center justify-center text-2xl ${blocked ? "bg-slate-100" : connected ? "bg-green-100" : "bg-slate-100"}`}>
        {icon}
        {blocked && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-slate-400 rounded-full flex items-center justify-center text-white text-xs">🔒</span>
        )}
      </div>
      <div className="text-center">
        <p className="text-sm font-semibold text-slate-800">{title}</p>
        {count != null && count > 0 && (
          <p className="text-xs text-slate-400">{count} registro{count !== 1 ? "s" : ""}</p>
        )}
      </div>
      <span
        className={`text-xs font-semibold px-3 py-1 rounded-full ${
          blocked
            ? "bg-slate-200 text-slate-500"
            : connected
            ? "bg-green-100 text-green-700"
            : "bg-slate-100 text-slate-600 hover:bg-green-50 hover:text-green-700"
        }`}
      >
        {blocked ? "Próximamente" : connected ? "Conectado ✓" : subtitle}
      </span>
    </button>
  );
}

// ─── Inline Forms ─────────────────────────────────────────────────────────────

const inputCls = "w-full border border-slate-200 bg-slate-50 text-slate-800 rounded-xl px-4 py-2.5 text-sm placeholder-slate-400 focus:outline-none focus:border-green-400 focus:bg-white transition-colors";
const btnCls = "w-full bg-green-500 hover:bg-green-600 disabled:opacity-50 text-white font-bold rounded-xl py-2.5 text-sm transition-colors";

function FinerioForm({ onSuccess }: { onSuccess?: () => void }) {
  const { banks, credential, credentialStatus, accounts, transactions, loading, error, success, connect, checkStatus, syncAccounts, syncTransactions, revoke } = useFinerio();
  const [step, setStep] = useState<"bank" | "credentials">("bank");
  const [form, setForm] = useState({ bankId: "", username: "", password: "", otp: "" });

  const selectedBank = banks.find((b) => b.id === form.bankId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.bankId || !form.username || !form.password) return;
    try {
      await connect({ bankId: form.bankId, username: form.username, password: form.password, ...(form.otp ? { otp: form.otp } : {}) });
      setForm({ bankId: "", username: "", password: "", otp: "" });
      setStep("bank");
      onSuccess?.();
    } catch {}
  };

  if (credential) {
    return (
      <div className="space-y-3">
        {error && <p className="text-xs text-red-500 bg-red-50 border border-red-100 rounded-xl px-4 py-2">{error}</p>}
        {success && <p className="text-xs text-green-600 bg-green-50 border border-green-100 rounded-xl px-4 py-2">{success}</p>}
        <div className="flex items-center justify-between bg-slate-50 rounded-xl px-4 py-3">
          <span className="text-sm text-slate-600">Estado</span>
          <span className={`text-xs font-bold px-2 py-1 rounded-full ${credentialStatus?.status === "ACTIVE" || credential.status === "ACTIVE" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
            {credentialStatus?.status ?? credential.status}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <button onClick={() => checkStatus(credential.id)} disabled={loading} className="text-xs border border-slate-200 hover:border-green-300 rounded-xl py-2 text-slate-600 disabled:opacity-50">Verificar</button>
          <button onClick={() => syncAccounts(credential.id)} disabled={loading} className="text-xs border border-slate-200 hover:border-green-300 rounded-xl py-2 text-slate-600 disabled:opacity-50">Sync cuentas</button>
          <button onClick={() => syncTransactions(credential.id)} disabled={loading} className="text-xs border border-slate-200 hover:border-green-300 rounded-xl py-2 text-slate-600 disabled:opacity-50">Sync movimientos</button>
        </div>
        <button onClick={() => revoke(credential.id)} disabled={loading} className="w-full text-xs border border-red-200 text-red-500 hover:bg-red-50 rounded-xl py-2 disabled:opacity-50">Revocar acceso</button>
        {accounts.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Cuentas</p>
            {accounts.map((acc) => (
              <div key={acc.id} className="flex justify-between bg-slate-50 rounded-xl px-4 py-3 text-sm">
                <span className="text-slate-700">{acc.name} <span className="text-slate-400 text-xs">· {acc.type}</span></span>
                <span className="text-green-600 font-semibold">${acc.balance.toLocaleString("es-CO")}</span>
              </div>
            ))}
          </div>
        )}
        {transactions.length > 0 && (
          <div className="space-y-2 max-h-48 overflow-y-auto">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Últimas transacciones</p>
            {transactions.slice(0, 10).map((tx) => (
              <div key={tx.id} className="flex justify-between bg-slate-50 rounded-xl px-4 py-3 text-sm">
                <div>
                  <p className="text-slate-700">{tx.description}</p>
                  <p className="text-slate-400 text-xs">{new Date(tx.date).toLocaleDateString("es-CO")}</p>
                </div>
                <span className={`font-semibold ${tx.type === "CREDIT" ? "text-green-600" : "text-red-500"}`}>
                  {tx.type === "CREDIT" ? "+" : "-"}${Math.abs(tx.amount).toLocaleString("es-CO")}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error && <p className="text-xs text-red-500 bg-red-50 border border-red-100 rounded-xl px-4 py-2">{error}</p>}

      {step === "bank" && (
        <div className="space-y-4">
          <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-3 text-xs text-blue-700 leading-relaxed">
            <span className="font-semibold">¿Cómo funciona?</span> Finerio Connect accede a tu banco de forma segura.
            Tus credenciales viajan cifradas directamente a Finerio y{" "}
            <span className="font-semibold">nunca se almacenan</span> en Crédito Libre.
          </div>
          <select
            value={form.bankId}
            onChange={(e) => setForm((f) => ({ ...f, bankId: e.target.value }))}
            className={inputCls}
          >
            <option value="">Selecciona tu banco</option>
            {banks.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
          <button
            type="button"
            disabled={!form.bankId}
            onClick={() => setStep("credentials")}
            className={`${btnCls} disabled:opacity-40`}
          >
            Continuar con {selectedBank?.name ?? "banco seleccionado"}
          </button>
        </div>
      )}

      {step === "credentials" && (
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="flex items-center gap-3 bg-slate-50 rounded-xl px-4 py-3">
            <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center text-base">🏦</div>
            <div>
              <p className="text-sm font-semibold text-slate-800">{selectedBank?.name}</p>
              <p className="text-xs text-slate-400">Ingresa tus credenciales de banca en línea</p>
            </div>
            <button type="button" onClick={() => setStep("bank")} className="ml-auto text-xs text-slate-400 hover:text-slate-600 underline">Cambiar banco</button>
          </div>

          <div className="bg-amber-50 border border-amber-100 rounded-xl px-4 py-2.5 text-xs text-amber-700 flex items-start gap-2">
            <span>🔒</span>
            <span>Usa las mismas credenciales de tu app o portal web bancario. La conexión es segura y cifrada.</span>
          </div>

          <input type="text" placeholder="Usuario / Número de documento" value={form.username} onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))} className={inputCls} autoComplete="username" />
          <input type="password" placeholder="Contraseña del banco" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} className={inputCls} autoComplete="current-password" />
          <input type="text" placeholder="Clave dinámica / OTP (si aplica)" value={form.otp} onChange={(e) => setForm((f) => ({ ...f, otp: e.target.value }))} className={inputCls} />
          <button type="submit" disabled={loading || !form.username || !form.password} className={`${btnCls} disabled:opacity-40`}>
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Conectando con {selectedBank?.name}...
              </span>
            ) : `Conectar con ${selectedBank?.name ?? "banco"}`}
          </button>
        </form>
      )}
    </div>
  );
}

function PrometeoForm({ onSuccess }: { onSuccess?: () => void }) {
  const { providers, session, accounts, transactions, loading, error, success, connect, syncTransactions, loadAccounts, loadTransactions } = usePrometeo();
  const [step, setStep] = useState<"bank" | "credentials">("bank");
  const [form, setForm] = useState({ providerCode: "", username: "", password: "", otp: "" });

  const [syncingAccount, setSyncingAccount] = useState<string | null>(null);
  const selectedBank = providers.find((p) => p.code === form.providerCode);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.providerCode || !form.username || !form.password) return;
    try {
      const sess = await connect({ providerCode: form.providerCode, username: form.username, password: form.password, ...(form.otp ? { otp: form.otp } : {}) });
      setForm({ providerCode: "", username: "", password: "", otp: "" });
      setStep("bank");
      onSuccess?.();
      if (sess?.sessionId) await loadAccounts();
    } catch {}
  };

  const handleSyncAccount = async (accountNumber: string) => {
    if (!session?.sessionId) return;
    setSyncingAccount(accountNumber);
    try {
      await syncTransactions(session.sessionId, accountNumber);
    } finally {
      setSyncingAccount(null);
    }
  };

  if (session) {
    return (
      <div className="space-y-3">
        {error && <p className="text-xs text-red-500 bg-red-50 border border-red-100 rounded-xl px-4 py-2">{error}</p>}
        {success && <p className="text-xs text-green-600 bg-green-50 border border-green-100 rounded-xl px-4 py-2">{success}</p>}
        <div className="flex items-center justify-between bg-slate-50 rounded-xl px-4 py-3">
          <span className="text-sm text-slate-600">Estado de sesión</span>
          <span className={`text-xs font-bold px-2 py-1 rounded-full ${session.status === "LOGGED_IN" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>{session.status}</span>
        </div>
        <button onClick={() => { loadAccounts(); loadTransactions(); }} disabled={loading} className="w-full text-xs border border-slate-200 hover:border-green-300 rounded-xl py-2 text-slate-600 disabled:opacity-50">
          Actualizar cuentas y movimientos
        </button>
        {accounts.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Cuentas — presiona Sync para importar movimientos al modelo</p>
            {accounts.map((acc) => (
              <div key={acc.id} className="flex items-center justify-between bg-slate-50 rounded-xl px-4 py-3 text-sm gap-3">
                <div className="min-w-0">
                  <p className="text-slate-700 truncate">{acc.name}</p>
                  <p className="text-slate-400 text-xs font-mono">{acc.number}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="text-green-600 font-semibold text-xs">${acc.balance.toLocaleString("es-CO")}</span>
                  <button
                    onClick={() => handleSyncAccount(acc.number)}
                    disabled={loading || syncingAccount === acc.number}
                    className="text-xs bg-green-50 border border-green-200 text-green-700 hover:bg-green-100 rounded-lg px-2 py-1 disabled:opacity-50"
                  >
                    {syncingAccount === acc.number ? "..." : "Sync"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
        {transactions.length > 0 && (
          <div className="space-y-2 max-h-48 overflow-y-auto">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Movimientos</p>
            {transactions.slice(0, 10).map((tx) => (
              <div key={tx.id} className="flex justify-between bg-slate-50 rounded-xl px-4 py-3 text-sm">
                <div>
                  <p className="text-slate-700">{tx.detail}</p>
                  <p className="text-slate-400 text-xs">{new Date(tx.date).toLocaleDateString("es-CO")}</p>
                </div>
                <div className="text-right">
                  {tx.credit > 0 && <p className="text-green-600 font-semibold">+${tx.credit.toLocaleString("es-CO")}</p>}
                  {tx.debit > 0 && <p className="text-red-500 font-semibold">-${tx.debit.toLocaleString("es-CO")}</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error && <p className="text-xs text-red-500 bg-red-50 border border-red-100 rounded-xl px-4 py-2">{error}</p>}

      {/* Paso 1: seleccionar banco */}
      {step === "bank" && (
        <div className="space-y-4">
          <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-3 text-xs text-blue-700 leading-relaxed">
            <span className="font-semibold">¿Cómo funciona?</span> Prometeo se conecta a tu banco de forma segura
            usando tus credenciales. Tus datos viajan cifrados directamente a Prometeo
            y <span className="font-semibold">nunca se almacenan</span> en Crédito Libre.
          </div>
          <select
            value={form.providerCode}
            onChange={(e) => setForm((f) => ({ ...f, providerCode: e.target.value }))}
            className={inputCls}
          >
            <option value="">Selecciona tu banco</option>
            {providers.map((p) => <option key={p.code} value={p.code}>{p.name} ({p.country})</option>)}
          </select>
          <button
            type="button"
            disabled={!form.providerCode}
            onClick={() => setStep("credentials")}
            className={`${btnCls} disabled:opacity-40`}
          >
            Continuar con {selectedBank?.name ?? "banco seleccionado"}
          </button>
        </div>
      )}

      {/* Paso 2: credenciales */}
      {step === "credentials" && (
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="flex items-center gap-3 bg-slate-50 rounded-xl px-4 py-3">
            <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center text-base">🏦</div>
            <div>
              <p className="text-sm font-semibold text-slate-800">{selectedBank?.name}</p>
              <p className="text-xs text-slate-400">Ingresa tus credenciales de banca en línea</p>
            </div>
            <button type="button" onClick={() => setStep("bank")} className="ml-auto text-xs text-slate-400 hover:text-slate-600 underline">Cambiar banco</button>
          </div>

          <div className="bg-amber-50 border border-amber-100 rounded-xl px-4 py-2.5 text-xs text-amber-700 flex items-start gap-2">
            <span>🔒</span>
            <span>Usa las mismas credenciales de tu app o portal web bancario. La conexión es segura y cifrada.</span>
          </div>

          <input type="text" placeholder="Usuario / Número de documento" value={form.username} onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))} className={inputCls} autoComplete="username" />
          <input type="password" placeholder="Contraseña del banco" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} className={inputCls} autoComplete="current-password" />
          <input type="text" placeholder="Clave dinámica / OTP (si aplica)" value={form.otp} onChange={(e) => setForm((f) => ({ ...f, otp: e.target.value }))} className={inputCls} />
          <button type="submit" disabled={loading || !form.username || !form.password} className={`${btnCls} disabled:opacity-40`}>
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Conectando con {selectedBank?.name}...
              </span>
            ) : `Conectar con ${selectedBank?.name ?? "banco"}`}
          </button>
        </form>
      )}
    </div>
  );
}

function BelvoForm({ onSuccess }: { onSuccess?: () => void }) {
  const { link, syncResult, loading, error, success, openWidget, syncData, revoke } = useBelvo();

  const statusColor: Record<string, string> = {
    valid: "bg-green-100 text-green-700",
    unconfirmed: "bg-yellow-100 text-yellow-700",
    token_required: "bg-yellow-100 text-yellow-700",
    invalid: "bg-red-100 text-red-600",
  };

  return (
    <div className="space-y-4">
      {error && <p className="text-xs text-red-500 bg-red-50 border border-red-100 rounded-xl px-4 py-2">{error}</p>}
      {success && <p className="text-xs text-green-600 bg-green-50 border border-green-100 rounded-xl px-4 py-2">{success}</p>}

      {!link ? (
        <div className="flex flex-col items-center gap-4 py-4 text-center">
          <div className="w-14 h-14 rounded-2xl bg-violet-50 flex items-center justify-center text-2xl">🏦</div>
          <div>
            <p className="text-sm font-semibold text-slate-700">Conecta tu banco con Belvo</p>
            <p className="text-xs text-slate-400 mt-1">Se abrirá el widget oficial de Belvo de forma segura</p>
          </div>
          <button onClick={() => openWidget(onSuccess)} disabled={loading} className={btnCls}>
            {loading ? "Abriendo widget..." : "Conectar con Belvo"}
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between bg-slate-50 rounded-xl px-4 py-3">
            <div>
              <span className="text-sm text-slate-600">Banco conectado</span>
              {link.institution && <p className="text-xs text-slate-400">{link.institution}</p>}
            </div>
            <span className={`text-xs font-bold px-2 py-1 rounded-full ${statusColor[link.status] ?? "bg-slate-100 text-slate-600"}`}>{link.status}</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => syncData()} disabled={loading} className="text-xs border border-slate-200 hover:border-green-300 rounded-xl py-2 text-slate-600 disabled:opacity-50">Sincronizar datos</button>
            <button onClick={() => revoke()} disabled={loading} className="text-xs border border-red-200 text-red-500 hover:bg-red-50 rounded-xl py-2 disabled:opacity-50">Desconectar</button>
          </div>
        </div>
      )}

      {syncResult && (
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="bg-slate-50 rounded-xl px-4 py-3 text-center">
            <p className="text-slate-400 text-xs">Cuentas sincronizadas</p>
            <p className="text-slate-800 font-bold text-lg">{syncResult.accountsSaved}</p>
          </div>
          <div className="bg-slate-50 rounded-xl px-4 py-3 text-center">
            <p className="text-slate-400 text-xs">Transacciones importadas</p>
            <p className="text-slate-800 font-bold text-lg">{syncResult.transactionsSaved}</p>
          </div>
          {syncResult.score.score > 0 && (
            <div className="col-span-2 bg-green-50 border border-green-100 rounded-xl px-4 py-3 flex items-center justify-between">
              <span className="text-xs text-green-700 font-medium">Score actualizado</span>
              <span className="text-green-700 font-bold">{syncResult.score.score} pts · {syncResult.score.scoreCategory}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function PseForm() {
  const { banks, payments, currentPayment, loading, error, success, initiatePayment, checkPaymentStatus } = usePse();
  const [form, setForm] = useState({ loanId: "", installmentId: "", amount: "", bankCode: "", description: "" });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.loanId || !form.installmentId || !form.amount || !form.bankCode) return;
    try {
      await initiatePayment({ loanId: form.loanId, installmentId: form.installmentId, amount: Number(form.amount), bankCode: form.bankCode, description: form.description || undefined });
      setForm({ loanId: "", installmentId: "", amount: "", bankCode: "", description: "" });
    } catch {}
  };

  return (
    <div className="space-y-4">
      {error && <p className="text-xs text-red-500 bg-red-50 border border-red-100 rounded-xl px-4 py-2">{error}</p>}
      {success && <p className="text-xs text-green-600 bg-green-50 border border-green-100 rounded-xl px-4 py-2">{success}</p>}

      <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-3">
        <input type="text" placeholder="ID del préstamo *" value={form.loanId} onChange={(e) => setForm((f) => ({ ...f, loanId: e.target.value }))} className={inputCls} />
        <input type="text" placeholder="ID de la cuota *" value={form.installmentId} onChange={(e) => setForm((f) => ({ ...f, installmentId: e.target.value }))} className={inputCls} />
        <input type="number" placeholder="Monto (COP) *" value={form.amount} onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))} className={inputCls} />
        <select value={form.bankCode} onChange={(e) => setForm((f) => ({ ...f, bankCode: e.target.value }))} className={inputCls}>
          <option value="">Banco *</option>
          {banks.map((b) => <option key={b.code} value={b.code}>{b.name}</option>)}
        </select>
        <input type="text" placeholder="Descripción (opcional)" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} className={`${inputCls} col-span-2`} />
        <button type="submit" disabled={loading} className={`${btnCls} col-span-2`}>{loading ? "Procesando..." : "Iniciar pago PSE"}</button>
      </form>

      {currentPayment?.transactionUrl && (
        <a href={currentPayment.transactionUrl} target="_blank" rel="noopener noreferrer" className="block text-center text-sm text-green-600 underline">Ir al portal de pago →</a>
      )}

      {payments.length > 0 && (
        <div className="space-y-2 max-h-40 overflow-y-auto">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Historial PSE</p>
          {payments.map((p) => (
            <div key={p.id} className="flex items-center justify-between bg-slate-50 rounded-xl px-4 py-3 text-sm">
              <div>
                <p className="text-slate-700">${p.amount.toLocaleString("es-CO")} COP</p>
                <p className="text-slate-400 text-xs">{new Date(p.createdAt).toLocaleDateString("es-CO")}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-xs font-bold ${p.status === "APPROVED" ? "text-green-600" : p.status === "PENDING" ? "text-yellow-600" : "text-red-500"}`}>{p.status}</span>
                {p.status === "PENDING" && <button onClick={() => checkPaymentStatus(p.id)} className="text-xs text-slate-400 hover:text-slate-600 underline">Actualizar</button>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Connect Provider Panel ───────────────────────────────────────────────────

interface ProviderOption { value: string; label: string; icon: string }

function ConnectProviderPanel({ userId, type, providers, onFetchData, loading }: {
  userId: string;
  type: "services" | "purchases";
  providers: ProviderOption[];
  onFetchData: (provider: string, username: string) => Promise<number>;
  loading: boolean;
}) {
  const [step, setStep] = useState<"idle" | "credentials" | "connected">("idle");
  const [provider, setProvider] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [fetching, setFetching] = useState(false);
  const [imported, setImported] = useState(0);
  const [connectedLabel, setConnectedLabel] = useState("");
  const [showWebhook, setShowWebhook] = useState(false);

  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";
  const webhookUrl = `${apiBaseUrl}/api/webhooks/${type}/${userId}`;
  const selectedProvider = providers.find((p) => p.value === provider);

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!provider || !username || !password) return;
    setFetching(true);
    try {
      const count = await onFetchData(provider, username);
      setImported(count);
      setConnectedLabel(selectedProvider?.label ?? provider);
      setStep("connected");
    } finally {
      setFetching(false);
    }
  };

  const handleDisconnect = () => {
    setStep("idle");
    setProvider("");
    setUsername("");
    setPassword("");
    setImported(0);
  };

  if (step === "connected") {
    return (
      <div className="rounded-xl border border-green-200 bg-green-50 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-green-100 flex items-center justify-center text-base">
              {providers.find((p) => p.label === connectedLabel)?.icon ?? "🏢"}
            </span>
            <div>
              <p className="text-sm font-semibold text-green-800">{connectedLabel}</p>
              <p className="text-xs text-green-600">{imported} registro{imported !== 1 ? "s" : ""} importado{imported !== 1 ? "s" : ""}</p>
            </div>
          </div>
          <span className="text-xs font-bold bg-green-100 text-green-700 px-2 py-1 rounded-full">Conectado ✓</span>
        </div>
        <button type="button" onClick={handleDisconnect} className="w-full text-xs border border-red-200 text-red-500 hover:bg-red-50 rounded-lg py-2 transition-colors">
          Desconectar
        </button>
        <button type="button" onClick={() => setShowWebhook((v) => !v)} className="w-full text-xs text-slate-400 hover:text-slate-600 underline">
          {showWebhook ? "Ocultar URL webhook" : "Ver URL webhook"}
        </button>
        {showWebhook && (
          <div className="flex items-center gap-2 bg-white rounded-lg border border-slate-200 px-3 py-2">
            <code className="text-xs text-slate-600 truncate flex-1">{webhookUrl}</code>
            <button type="button" onClick={() => navigator.clipboard?.writeText(webhookUrl)} className="text-xs text-slate-400 hover:text-slate-600 flex-shrink-0" title="Copiar">📋</button>
          </div>
        )}
      </div>
    );
  }

  if (step === "credentials") {
    return (
      <div className="rounded-xl border border-blue-100 bg-blue-50 p-4 space-y-3">
        <div className="flex items-center gap-2">
          <span className="text-base">🔗</span>
          <span className="text-xs font-bold text-blue-700 uppercase tracking-wide">Conectar proveedor</span>
          <button type="button" onClick={() => setStep("idle")} className="ml-auto text-xs text-slate-400 hover:text-slate-600 underline">Cancelar</button>
        </div>

        <div className="bg-amber-50 border border-amber-100 rounded-lg px-3 py-2 text-xs text-amber-700 flex items-start gap-2">
          <span>🔒</span>
          <span>Tus credenciales viajan cifradas. Crédito Libre <strong>nunca las almacena</strong>.</span>
        </div>

        <form onSubmit={handleConnect} className="space-y-2">
          <select
            value={provider}
            onChange={(e) => setProvider(e.target.value)}
            className={inputCls}
            required
          >
            <option value="">Selecciona proveedor</option>
            {providers.map((p) => (
              <option key={p.value} value={p.value}>{p.icon} {p.label}</option>
            ))}
          </select>

          {selectedProvider && (
            <div className="flex items-center gap-2 bg-white rounded-lg border border-blue-200 px-3 py-2">
              <span className="text-lg">{selectedProvider.icon}</span>
              <span className="text-sm font-semibold text-slate-700">{selectedProvider.label}</span>
            </div>
          )}

          <input
            type="text"
            placeholder="Usuario / Número de cuenta"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className={inputCls}
            autoComplete="username"
            required
          />
          <input
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputCls}
            autoComplete="current-password"
            required
          />

          <button
            type="submit"
            disabled={fetching || loading || !provider || !username || !password}
            className={`${btnCls} disabled:opacity-40`}
          >
            {fetching ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Obteniendo historial...
              </span>
            ) : "Conectar y traer datos"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-xl">🔗</div>
        <div className="flex-1">
          <p className="text-sm font-semibold text-slate-700">Conecta tu proveedor</p>
          <p className="text-xs text-slate-400">Importa tu historial automáticamente</p>
        </div>
      </div>
      <button
        type="button"
        onClick={() => setStep("credentials")}
        className="w-full bg-green-500 hover:bg-green-600 text-white font-bold rounded-xl py-2.5 text-sm transition-colors"
      >
        Conectar
      </button>
      <button type="button" onClick={() => setShowWebhook((v) => !v)} className="w-full text-xs text-slate-400 hover:text-slate-600 underline">
        {showWebhook ? "Ocultar URL webhook" : "Ver URL webhook"}
      </button>
      {showWebhook && (
        <div className="flex items-center gap-2 bg-white rounded-lg border border-slate-200 px-3 py-2">
          <code className="text-xs text-slate-600 truncate flex-1">{webhookUrl}</code>
          <button type="button" onClick={() => navigator.clipboard?.writeText(webhookUrl)} className="text-xs text-slate-400 hover:text-slate-600 flex-shrink-0" title="Copiar">📋</button>
        </div>
      )}
    </div>
  );
}

const SERVICE_TYPE_LABELS: Record<ServiceType, string> = {
  WATER: "Agua",
  ELECTRICITY: "Luz / Energía",
  GAS: "Gas",
  PHONE: "Teléfono fijo",
  MOBILE: "Celular",
  INTERNET: "Internet",
  TV: "TV / Cable",
};

function ServicesForm({ userId }: { userId: string }) {
  const { servicePayments, addServicePayment, loading, error, success } = useAlternativeData(userId);
  const [form, setForm] = useState<{
    serviceType: ServiceType;
    providerName: string;
    billingPeriod: string;
    amountDue: string;
    dueDate: string;
    isPaid: boolean;
    paidDate: string;
    daysLate: string;
  }>({
    serviceType: "ELECTRICITY",
    providerName: "",
    billingPeriod: "",
    amountDue: "",
    dueDate: "",
    isPaid: true,
    paidDate: "",
    daysLate: "0",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.providerName || !form.amountDue || !form.dueDate || !form.billingPeriod) return;
    try {
      await addServicePayment({
        serviceType: form.serviceType,
        providerName: form.providerName,
        billingPeriod: form.billingPeriod,
        amountDue: Number(form.amountDue),
        dueDate: form.dueDate,
        isPaid: form.isPaid,
        ...(form.paidDate ? { paidDate: form.paidDate } : {}),
        daysLate: Number(form.daysLate) || 0,
      });
      setForm({ serviceType: "ELECTRICITY", providerName: "", billingPeriod: "", amountDue: "", dueDate: "", isPaid: true, paidDate: "", daysLate: "0" });
    } catch {}
  };

  const simulateWebhook = async () => {
    const now = new Date();
    const bp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const due = new Date(now); due.setDate(20);
    const paid = new Date(now); paid.setDate(18);
    const samples: Parameters<typeof addServicePayment>[0][] = [
      { serviceType: "ELECTRICITY", providerName: "EPM",   billingPeriod: bp, amountDue: 87000, dueDate: due.toISOString().slice(0,10), isPaid: true, paidDate: paid.toISOString().slice(0,10), daysLate: 0 },
      { serviceType: "INTERNET",    providerName: "Claro", billingPeriod: bp, amountDue: 72000, dueDate: due.toISOString().slice(0,10), isPaid: true, paidDate: paid.toISOString().slice(0,10), daysLate: 0 },
    ];
    for (const s of samples) await addServicePayment(s);
  };

  return (
    <div className="space-y-4">
      <WebhookPanel userId={userId} type="services" onSimulate={simulateWebhook} loading={loading} />
      {error && <p className="text-xs text-red-500 bg-red-50 border border-red-100 rounded-xl px-4 py-2">{error}</p>}
      {success && <p className="text-xs text-green-600 bg-green-50 border border-green-100 rounded-xl px-4 py-2">{success}</p>}
      <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-3">
        <select value={form.serviceType} onChange={(e) => setForm((f) => ({ ...f, serviceType: e.target.value as ServiceType }))} className={inputCls}>
          {(Object.entries(SERVICE_TYPE_LABELS) as [ServiceType, string][]).map(([val, label]) => (
            <option key={val} value={val}>{label}</option>
          ))}
        </select>
        <input type="text" placeholder="Proveedor (ej: EPM, ETB, Claro)" value={form.providerName} onChange={(e) => setForm((f) => ({ ...f, providerName: e.target.value }))} className={inputCls} />
        <input type="month" placeholder="Período (ej: 2024-03)" value={form.billingPeriod} onChange={(e) => setForm((f) => ({ ...f, billingPeriod: e.target.value }))} className={inputCls} title="Período de facturación" />
        <input type="number" placeholder="Valor de la factura (COP)" value={form.amountDue} onChange={(e) => setForm((f) => ({ ...f, amountDue: e.target.value }))} className={inputCls} />
        <div className="col-span-2 grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Fecha límite de pago</label>
            <input type="date" value={form.dueDate} onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))} className={inputCls} />
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Fecha en que pagó (opcional)</label>
            <input type="date" value={form.paidDate} onChange={(e) => setForm((f) => ({ ...f, paidDate: e.target.value }))} className={inputCls} />
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
          <input type="checkbox" checked={form.isPaid} onChange={(e) => setForm((f) => ({ ...f, isPaid: e.target.checked }))} className="accent-green-500" />
          Factura pagada
        </label>
        <input type="number" placeholder="Días de mora (0 = a tiempo)" value={form.daysLate} onChange={(e) => setForm((f) => ({ ...f, daysLate: e.target.value }))} className={inputCls} min="0" />
        <button type="submit" disabled={loading} className={`${btnCls} col-span-2`}>{loading ? "Guardando..." : "Registrar pago de servicio"}</button>
      </form>
      {servicePayments.slice(0, 5).map((sp) => (
        <div key={sp.id} className="flex justify-between bg-slate-50 rounded-xl px-4 py-3 text-sm">
          <span className="text-slate-700">{SERVICE_TYPE_LABELS[sp.serviceType] ?? sp.serviceType} — {sp.providerName}</span>
          <span className={`text-xs font-bold ${sp.daysLate === 0 ? "text-green-600" : "text-red-500"}`}>
            {sp.daysLate === 0 ? "A tiempo" : `${sp.daysLate}d de mora`}
          </span>
        </div>
      ))}
    </div>
  );
}

const SOCIAL_PLATFORMS: { value: SocialPlatform; label: string }[] = [
  { value: "INSTAGRAM", label: "Instagram" },
  { value: "FACEBOOK", label: "Facebook" },
  { value: "LINKEDIN", label: "LinkedIn" },
  { value: "TWITTER", label: "Twitter / X" },
  { value: "TIKTOK", label: "TikTok" },
  { value: "WHATSAPP", label: "WhatsApp" },
];

function SocialForm({ userId }: { userId: string }) {
  const { socialData, addSocialData, loading, error, success } = useAlternativeData(userId);
  const [form, setForm] = useState<{
    platform: SocialPlatform | "";
    followersCount: string;
    followingCount: string;
    postsCount: string;
    accountAge: string;
    isVerified: boolean;
    profileUrl: string;
  }>({ platform: "", followersCount: "", followingCount: "", postsCount: "", accountAge: "", isVerified: false, profileUrl: "" });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.platform) return;
    try {
      await addSocialData({
        platform: form.platform as SocialPlatform,
        ...(form.profileUrl ? { profileUrl: form.profileUrl } : {}),
        ...(form.followersCount ? { followersCount: Number(form.followersCount) } : {}),
        ...(form.followingCount ? { followingCount: Number(form.followingCount) } : {}),
        ...(form.postsCount ? { postsCount: Number(form.postsCount) } : {}),
        ...(form.accountAge ? { accountAge: Number(form.accountAge) } : {}),
        isVerified: form.isVerified,
      });
      setForm({ platform: "", followersCount: "", followingCount: "", postsCount: "", accountAge: "", isVerified: false, profileUrl: "" });
    } catch {}
  };

  return (
    <div className="space-y-4">
      {error && <p className="text-xs text-red-500 bg-red-50 border border-red-100 rounded-xl px-4 py-2">{error}</p>}
      {success && <p className="text-xs text-green-600 bg-green-50 border border-green-100 rounded-xl px-4 py-2">{success}</p>}
      <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-3">
        <select value={form.platform} onChange={(e) => setForm((f) => ({ ...f, platform: e.target.value as SocialPlatform }))} className={`${inputCls} col-span-2`}>
          <option value="">Selecciona plataforma</option>
          {SOCIAL_PLATFORMS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
        </select>
        <input type="url" placeholder="URL del perfil (opcional)" value={form.profileUrl} onChange={(e) => setForm((f) => ({ ...f, profileUrl: e.target.value }))} className={`${inputCls} col-span-2`} />
        <input type="number" placeholder="Seguidores" value={form.followersCount} onChange={(e) => setForm((f) => ({ ...f, followersCount: e.target.value }))} className={inputCls} min="0" />
        <input type="number" placeholder="Siguiendo" value={form.followingCount} onChange={(e) => setForm((f) => ({ ...f, followingCount: e.target.value }))} className={inputCls} min="0" />
        <input type="number" placeholder="Publicaciones" value={form.postsCount} onChange={(e) => setForm((f) => ({ ...f, postsCount: e.target.value }))} className={inputCls} min="0" />
        <input type="number" placeholder="Antigüedad (días)" value={form.accountAge} onChange={(e) => setForm((f) => ({ ...f, accountAge: e.target.value }))} className={inputCls} min="0" />
        <label className="col-span-2 flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
          <input type="checkbox" checked={form.isVerified} onChange={(e) => setForm((f) => ({ ...f, isVerified: e.target.checked }))} className="accent-green-500" />
          Cuenta verificada
        </label>
        <button type="submit" disabled={loading || !form.platform} className={`${btnCls} col-span-2 disabled:opacity-40`}>{loading ? "Guardando..." : "Registrar red social"}</button>
      </form>
      {socialData.slice(0, 4).map((s) => (
        <div key={s.id} className="flex justify-between bg-slate-50 rounded-xl px-4 py-3 text-sm">
          <span className="text-slate-700">{SOCIAL_PLATFORMS.find((p) => p.value === s.platform)?.label ?? s.platform}</span>
          <span className="text-slate-500 text-xs">
            {s.isVerified ? "✓ Verificada" : ""}
            {s.followersCount ? ` · ${s.followersCount.toLocaleString()} seguidores` : ""}
          </span>
        </div>
      ))}
    </div>
  );
}

const PURCHASE_CATEGORIES = ["Tecnología", "Ropa", "Alimentos", "Hogar", "Salud", "Entretenimiento", "Viajes", "Educación", "Otra"];

function PurchasesForm({ userId }: { userId: string }) {
  const { purchases, addPurchase, loading, error, success } = useAlternativeData(userId);
  const [form, setForm] = useState({
    platform: "",
    category: "",
    amount: "",
    purchaseDate: "",
    isCompleted: true,
    hasReturn: false,
    paymentMethod: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.platform || !form.amount || !form.purchaseDate || !form.category) return;
    try {
      await addPurchase({
        platform: form.platform,
        category: form.category,
        amount: Number(form.amount),
        purchaseDate: form.purchaseDate,
        isCompleted: form.isCompleted,
        hasReturn: form.hasReturn,
        ...(form.paymentMethod ? { paymentMethod: form.paymentMethod } : {}),
      });
      setForm({ platform: "", category: "", amount: "", purchaseDate: "", isCompleted: true, hasReturn: false, paymentMethod: "" });
    } catch {}
  };

  const simulateWebhook = async () => {
    const today = new Date().toISOString().slice(0, 10);
    const samples: Parameters<typeof addPurchase>[0][] = [
      { platform: "MercadoLibre", category: "Tecnología", amount: 320000, purchaseDate: today, isCompleted: true, hasReturn: false, paymentMethod: "tarjeta" },
      { platform: "Rappi",        category: "Alimentos",  amount: 42000,  purchaseDate: today, isCompleted: true, hasReturn: false, paymentMethod: "tarjeta" },
    ];
    for (const c of samples) await addPurchase(c);
  };

  return (
    <div className="space-y-4">
      <WebhookPanel userId={userId} type="purchases" onSimulate={simulateWebhook} loading={loading} />
      {error && <p className="text-xs text-red-500 bg-red-50 border border-red-100 rounded-xl px-4 py-2">{error}</p>}
      {success && <p className="text-xs text-green-600 bg-green-50 border border-green-100 rounded-xl px-4 py-2">{success}</p>}
      <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-3">
        <select value={form.platform} onChange={(e) => setForm((f) => ({ ...f, platform: e.target.value }))} className={inputCls}>
          <option value="">Plataforma *</option>
          {["Amazon", "MercadoLibre", "Rappi", "iFood", "Falabella", "Exito", "Otra"].map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
        <select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} className={inputCls}>
          <option value="">Categoría *</option>
          {PURCHASE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <input type="number" placeholder="Monto (COP) *" value={form.amount} onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))} className={inputCls} min="0" />
        <input type="date" value={form.purchaseDate} onChange={(e) => setForm((f) => ({ ...f, purchaseDate: e.target.value }))} className={inputCls} title="Fecha de compra" />
        <input type="text" placeholder="Método de pago (ej: tarjeta, PSE)" value={form.paymentMethod} onChange={(e) => setForm((f) => ({ ...f, paymentMethod: e.target.value }))} className={`${inputCls} col-span-2`} />
        <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
          <input type="checkbox" checked={form.isCompleted} onChange={(e) => setForm((f) => ({ ...f, isCompleted: e.target.checked }))} className="accent-green-500" />
          Compra completada
        </label>
        <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
          <input type="checkbox" checked={form.hasReturn} onChange={(e) => setForm((f) => ({ ...f, hasReturn: e.target.checked }))} className="accent-red-400" />
          Tuvo devolución
        </label>
        <button type="submit" disabled={loading || !form.platform || !form.category || !form.amount || !form.purchaseDate} className={`${btnCls} col-span-2 disabled:opacity-40`}>{loading ? "Guardando..." : "Registrar compra"}</button>
      </form>
      {purchases.slice(0, 4).map((p) => (
        <div key={p.id} className="flex justify-between bg-slate-50 rounded-xl px-4 py-3 text-sm">
          <div>
            <p className="text-slate-700">{p.platform}</p>
            <p className="text-slate-400 text-xs">{p.category}</p>
          </div>
          <div className="text-right">
            <p className="text-green-600 font-semibold">${p.amount.toLocaleString("es-CO")}</p>
            {p.hasReturn && <p className="text-red-400 text-xs">Con devolución</p>}
          </div>
        </div>
      ))}
    </div>
  );
}

function DeviceForm({ userId }: { userId: string }) {
  const { deviceData, addDevice, loading, error, success } = useAlternativeData(userId);
  const [form, setForm] = useState({
    deviceModel: "",
    operatingSystem: "",
    osVersion: "",
    carrierName: "",
    hasMobileBanking: false,
    avgMonthlyRecharge: "",
    appInstallCount: "",
    accountAge: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.operatingSystem && !form.deviceModel && !form.carrierName) return;
    try {
      await addDevice({
        ...(form.deviceModel ? { deviceModel: form.deviceModel } : {}),
        ...(form.operatingSystem ? { operatingSystem: form.operatingSystem } : {}),
        ...(form.osVersion ? { osVersion: form.osVersion } : {}),
        ...(form.carrierName ? { carrierName: form.carrierName } : {}),
        hasMobileBanking: form.hasMobileBanking,
        ...(form.avgMonthlyRecharge ? { avgMonthlyRecharge: Number(form.avgMonthlyRecharge) } : {}),
        ...(form.appInstallCount ? { appInstallCount: Number(form.appInstallCount) } : {}),
        ...(form.accountAge ? { accountAge: Number(form.accountAge) } : {}),
      });
    } catch {}
  };

  return (
    <div className="space-y-4">
      {error && <p className="text-xs text-red-500 bg-red-50 border border-red-100 rounded-xl px-4 py-2">{error}</p>}
      {success && <p className="text-xs text-green-600 bg-green-50 border border-green-100 rounded-xl px-4 py-2">{success}</p>}
      <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-3">
        <input type="text" placeholder="Modelo (ej: Samsung Galaxy A54)" value={form.deviceModel} onChange={(e) => setForm((f) => ({ ...f, deviceModel: e.target.value }))} className={`${inputCls} col-span-2`} />
        <select value={form.operatingSystem} onChange={(e) => setForm((f) => ({ ...f, operatingSystem: e.target.value }))} className={inputCls}>
          <option value="">Sistema operativo</option>
          <option value="Android">Android</option>
          <option value="iOS">iOS</option>
        </select>
        <input type="text" placeholder="Versión OS (ej: 13, 16.5)" value={form.osVersion} onChange={(e) => setForm((f) => ({ ...f, osVersion: e.target.value }))} className={inputCls} />
        <input type="text" placeholder="Operador (ej: Claro, Tigo, Movistar)" value={form.carrierName} onChange={(e) => setForm((f) => ({ ...f, carrierName: e.target.value }))} className={inputCls} />
        <input type="number" placeholder="Recarga promedio mensual (COP)" value={form.avgMonthlyRecharge} onChange={(e) => setForm((f) => ({ ...f, avgMonthlyRecharge: e.target.value }))} className={inputCls} min="0" />
        <input type="number" placeholder="Apps instaladas (aprox.)" value={form.appInstallCount} onChange={(e) => setForm((f) => ({ ...f, appInstallCount: e.target.value }))} className={inputCls} min="0" />
        <input type="number" placeholder="Antigüedad SIM (días)" value={form.accountAge} onChange={(e) => setForm((f) => ({ ...f, accountAge: e.target.value }))} className={inputCls} min="0" />
        <label className="col-span-2 flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
          <input type="checkbox" checked={form.hasMobileBanking} onChange={(e) => setForm((f) => ({ ...f, hasMobileBanking: e.target.checked }))} className="accent-green-500" />
          Tiene app de banca móvil instalada
        </label>
        <button type="submit" disabled={loading} className={`${btnCls} col-span-2`}>
          {loading ? "Guardando..." : deviceData ? "Actualizar dispositivo" : "Registrar dispositivo"}
        </button>
      </form>
      {deviceData && (
        <div className="grid grid-cols-2 gap-2 text-sm">
          {[
            ...(deviceData.deviceModel ? [["Modelo", deviceData.deviceModel]] : []),
            ...(deviceData.operatingSystem ? [["Sistema", `${deviceData.operatingSystem}${deviceData.osVersion ? ` ${deviceData.osVersion}` : ""}`]] : []),
            ...(deviceData.carrierName ? [["Operador", deviceData.carrierName]] : []),
            ["Banca móvil", deviceData.hasMobileBanking ? "Sí" : "No"],
            ...(deviceData.avgMonthlyRecharge != null ? [["Recarga prom.", `$${Number(deviceData.avgMonthlyRecharge).toLocaleString("es-CO")}`]] : []),
          ].map(([k, v]) => (
            <div key={k} className="bg-slate-50 rounded-xl px-4 py-3">
              <p className="text-slate-400 text-xs">{k}</p>
              <p className="text-slate-800 font-semibold">{v}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

interface OpenFinancePageProps {
  userId: string;
}

const SERVICES: { id: ServiceId; icon: string; title: string; subtitle: string; blocked?: boolean }[] = [
  { id: "finerio",   icon: "🏦", title: "Finerio Connect",    subtitle: "Conectar" },
  { id: "prometeo",  icon: "🌎", title: "Prometeo LATAM",     subtitle: "Conectar" },
  { id: "belvo",     icon: "🔗", title: "Belvo",              subtitle: "Conectar" },
  { id: "pse",       icon: "💳", title: "Pagos PSE",          subtitle: "Conectar" },
  { id: "services",  icon: "🔌", title: "Servicios Públicos", subtitle: "Webhook" },
  { id: "social",    icon: "📱", title: "Redes Sociales",     subtitle: "Registrar", blocked: true },
  { id: "purchases", icon: "🛒", title: "Compras Digitales",  subtitle: "Webhook" },
  { id: "device",    icon: "📲", title: "Dispositivo Móvil",  subtitle: "Registrar", blocked: true },
];

const FORM_TITLES: Record<ServiceId, string> = {
  finerio:   "Conectar con Finerio",
  prometeo:  "Conectar con Prometeo",
  belvo:     "Conectar con Belvo",
  pse:       "Conectar y pagar con PSE",
  services:  "Registrar pago de servicio",
  social:    "Agregar red social",
  purchases: "Registrar compra digital",
  device:    "Registrar dispositivo",
};

export default function OpenFinancePage({ userId }: OpenFinancePageProps) {
  const [activeService, setActiveService] = useState<ServiceId | null>(null);
  const { servicePayments, socialData, purchases, deviceData } = useAlternativeData(userId);
  const finerio = useFinerio();
  const prometeo = usePrometeo();
  const belvo = useBelvo();

  const handleCardClick = useCallback((id: ServiceId) => {
    setActiveService((prev) => (prev === id ? null : id));
  }, []);

  const connectedMap: Partial<Record<ServiceId, boolean>> = {
    finerio: !!finerio.credential,
    prometeo: !!prometeo.session,
    belvo: !!belvo.link,
    services: servicePayments.length > 0,
    social: socialData.length > 0,
    purchases: purchases.length > 0,
    device: !!deviceData,
  };

  const countMap: Partial<Record<ServiceId, number>> = {
    services: servicePayments.length,
    social: socialData.length,
    purchases: purchases.length,
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-black text-slate-900">Servicios Financieros</h1>
          <p className="text-slate-500 text-sm mt-1">
            Conecta tus cuentas y registra datos para mejorar tu puntaje crediticio
          </p>
        </div>

        <div className="flex gap-6 items-start">

          {/* Left column — service cards + inline form */}
          <div className="flex-1 min-w-0 space-y-6">

            {/* Service cards grid */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
              <h2 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2">
                <span className="text-xl">🔗</span> Conectar Servicios Digitales
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {SERVICES.map((svc) => (
                  <ServiceCard
                    key={svc.id}
                    id={svc.id}
                    icon={<span role="img">{svc.icon}</span>}
                    title={svc.title}
                    subtitle={svc.subtitle}
                    connected={connectedMap[svc.id] ?? false}
                    blocked={svc.blocked}
                    count={countMap[svc.id]}
                    active={activeService === svc.id}
                    onClick={() => handleCardClick(svc.id)}
                  />
                ))}
              </div>
            </div>

            {/* Inline form panel */}
            {activeService && (
              <div className="bg-white rounded-2xl shadow-sm border border-green-100 p-6 transition-all">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-bold text-slate-800">
                    {FORM_TITLES[activeService]}
                  </h2>
                  <button
                    onClick={() => setActiveService(null)}
                    className="text-slate-400 hover:text-slate-600 text-xl leading-none"
                  >
                    ×
                  </button>
                </div>

                {activeService === "finerio"   && <FinerioForm onSuccess={() => {}} />}
                {activeService === "prometeo"  && <PrometeoForm onSuccess={() => {}} />}
                {activeService === "belvo"     && <BelvoForm onSuccess={() => {}} />}
                {activeService === "pse"       && <PseForm />}
                {activeService === "services"  && <ServicesForm userId={userId} />}
                {activeService === "social"    && <SocialForm userId={userId} />}
                {activeService === "purchases" && <PurchasesForm userId={userId} />}
                {activeService === "device"    && <DeviceForm userId={userId} />}
              </div>
            )}
          </div>

          {/* Right column — Score sidebar */}
          <div className="w-72 flex-shrink-0">
            <ScoreSidebar userId={userId} />
          </div>

        </div>
      </div>
    </div>
  );
}
