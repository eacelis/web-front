"use client";

import { useState, useCallback, useEffect } from "react";
import {
  getPrometeoProviders,
  connectPrometeo,
  syncPrometeoTransactions,
  getPrometeoTransactions,
  getPrometeoAccounts,
  FALLBACK_PROVIDERS,
  PrometeoProvider,
  PrometeoSession,
  PrometeoAccount,
  PrometeoTransaction,
  ConnectPrometeoPayload,
} from "../services/prometeoService";

export function usePrometeo() {
  const [providers, setProviders] = useState<PrometeoProvider[]>([]);
  const [session, setSession] = useState<PrometeoSession | null>(null);
  const [accounts, setAccounts] = useState<PrometeoAccount[]>([]);
  const [transactions, setTransactions] = useState<PrometeoTransaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadProviders = useCallback(async () => {
    try {
      const data = await getPrometeoProviders();
      setProviders(data.length > 0 ? data : FALLBACK_PROVIDERS);
    } catch {
      setProviders(FALLBACK_PROVIDERS);
    }
  }, []);

  const connect = useCallback(async (payload: ConnectPrometeoPayload) => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const sess = await connectPrometeo(payload);
      setSession(sess);
      setSuccess("Cuenta bancaria conectada exitosamente");
      return sess;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al conectar la cuenta bancaria");
      throw e;
    } finally {
      setLoading(false);
    }
  }, []);

  const syncTransactions = useCallback(async (sessionId: string, accountNumber: string, currency = "COP") => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      await syncPrometeoTransactions(sessionId, accountNumber, currency);
      const txs = await getPrometeoTransactions();
      setTransactions(txs);
      setSuccess("Transacciones sincronizadas exitosamente");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al sincronizar transacciones");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadAccounts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const accs = await getPrometeoAccounts();
      setAccounts(accs);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al cargar cuentas");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadTransactions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const txs = await getPrometeoTransactions();
      setTransactions(txs);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al cargar transacciones");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProviders();
  }, [loadProviders]);

  return {
    providers,
    session,
    accounts,
    transactions,
    loading,
    error,
    success,
    connect,
    syncTransactions,
    loadAccounts,
    loadTransactions,
  };
}
