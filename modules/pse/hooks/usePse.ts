"use client";

import { useState, useCallback, useEffect } from "react";
import {
  getPseBanks,
  createPsePayment,
  getPsePayments,
  getPsePaymentStatus,
  PseBank,
  PsePayment,
  CreatePsePaymentPayload,
} from "../services/pseService";

export function usePse() {
  const [banks, setBanks] = useState<PseBank[]>([]);
  const [payments, setPayments] = useState<PsePayment[]>([]);
  const [currentPayment, setCurrentPayment] = useState<PsePayment | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadBanks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getPseBanks();
      setBanks(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al cargar bancos PSE");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadPayments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getPsePayments();
      setPayments(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al cargar historial de pagos");
    } finally {
      setLoading(false);
    }
  }, []);

  const initiatePayment = useCallback(async (payload: CreatePsePaymentPayload) => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const payment = await createPsePayment(payload);
      setCurrentPayment(payment);
      setSuccess("Pago PSE iniciado exitosamente");
      if (payment.transactionUrl) {
        window.open(payment.transactionUrl, "_blank");
      }
      return payment;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al iniciar el pago PSE");
      throw e;
    } finally {
      setLoading(false);
    }
  }, []);

  const checkPaymentStatus = useCallback(async (paymentId: string) => {
    setLoading(true);
    setError(null);
    try {
      const payment = await getPsePaymentStatus(paymentId);
      setCurrentPayment(payment);
      setPayments((prev) =>
        prev.map((p) => (p.id === paymentId ? payment : p))
      );
      return payment;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al verificar estado del pago");
      throw e;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBanks();
    loadPayments();
  }, [loadBanks, loadPayments]);

  return {
    banks,
    payments,
    currentPayment,
    loading,
    error,
    success,
    initiatePayment,
    checkPaymentStatus,
    loadPayments,
  };
}
