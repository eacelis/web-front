"use client";

import { useState, useCallback, useEffect } from "react";
import {
  getFinerioBanks,
  connectFinerioCredential,
  getFinerioCredentialStatus,
  syncFinerioAccounts,
  syncFinerioTransactions,
  getFinerioTransactions,
  deleteFinerioCredential,
  FALLBACK_BANKS,
  FinerioBank,
  FinerioCredential,
  FinerioCredentialStatus,
  FinerioTransaction,
  FinerioAccount,
  ConnectFinerioPayload,
} from "../services/finerioService";

export function useFinerio() {
  const [banks, setBanks] = useState<FinerioBank[]>([]);
  const [credential, setCredential] = useState<FinerioCredential | null>(null);
  const [credentialStatus, setCredentialStatus] = useState<FinerioCredentialStatus | null>(null);
  const [accounts, setAccounts] = useState<FinerioAccount[]>([]);
  const [transactions, setTransactions] = useState<FinerioTransaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadBanks = useCallback(async () => {
    try {
      const data = await getFinerioBanks();
      setBanks(data.length > 0 ? data : FALLBACK_BANKS);
    } catch {
      setBanks(FALLBACK_BANKS);
    }
  }, []);

  const connect = useCallback(async (payload: ConnectFinerioPayload) => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const cred = await connectFinerioCredential(payload);
      setCredential(cred);
      setSuccess("Cuenta bancaria conectada exitosamente");
      return cred;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al conectar la cuenta bancaria");
      throw e;
    } finally {
      setLoading(false);
    }
  }, []);

  const checkStatus = useCallback(async (credentialId: string) => {
    setLoading(true);
    setError(null);
    try {
      const status = await getFinerioCredentialStatus(credentialId);
      setCredentialStatus(status);
      return status;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al verificar estado de la credencial");
      throw e;
    } finally {
      setLoading(false);
    }
  }, []);

  const syncAccounts = useCallback(async (credentialId: string) => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const accs = await syncFinerioAccounts(credentialId);
      setAccounts(accs);
      setSuccess(`${accs.length} cuenta(s) sincronizada(s)`);
      return accs;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al sincronizar cuentas");
      throw e;
    } finally {
      setLoading(false);
    }
  }, []);

  const syncTransactions = useCallback(async (credentialId: string) => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      await syncFinerioTransactions(credentialId);
      const txs = await getFinerioTransactions();
      setTransactions(txs);
      setSuccess("Transacciones sincronizadas exitosamente");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al sincronizar transacciones");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadTransactions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const txs = await getFinerioTransactions();
      setTransactions(txs);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al cargar transacciones");
    } finally {
      setLoading(false);
    }
  }, []);

  const revoke = useCallback(async (credentialId: string) => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      await deleteFinerioCredential(credentialId);
      setCredential(null);
      setCredentialStatus(null);
      setAccounts([]);
      setTransactions([]);
      setSuccess("Acceso bancario revocado");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al revocar acceso");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBanks();
  }, [loadBanks]);

  return {
    banks,
    credential,
    credentialStatus,
    accounts,
    transactions,
    loading,
    error,
    success,
    connect,
    checkStatus,
    syncAccounts,
    syncTransactions,
    loadTransactions,
    revoke,
  };
}
