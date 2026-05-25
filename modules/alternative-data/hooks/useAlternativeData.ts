"use client";

import { useState, useCallback, useEffect } from "react";
import {
  registerServicePayment,
  getServicePayments,
  registerSocialData,
  getSocialData,
  registerPurchase,
  getPurchases,
  registerDevice,
  getDeviceData,
  ServicePayment,
  RegisterServicePayload,
  SocialData,
  RegisterSocialPayload,
  Purchase,
  RegisterPurchasePayload,
  DeviceData,
  RegisterDevicePayload,
} from "../services/alternativeDataService";

export function useAlternativeData(userId: string) {
  const [servicePayments, setServicePayments] = useState<ServicePayment[]>([]);
  const [socialData, setSocialData] = useState<SocialData[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [deviceData, setDeviceData] = useState<DeviceData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    setError(null);
    try {
      const [services, social, purchases_, device] = await Promise.allSettled([
        getServicePayments(userId),
        getSocialData(userId),
        getPurchases(userId),
        getDeviceData(userId),
      ]);

      if (services.status === "fulfilled") setServicePayments(services.value);
      if (social.status === "fulfilled") setSocialData(social.value);
      if (purchases_.status === "fulfilled") setPurchases(purchases_.value);
      if (device.status === "fulfilled") setDeviceData(device.value);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al cargar datos alternativos");
    } finally {
      setLoading(false);
    }
  }, [userId]);

  const addServicePayment = useCallback(async (payload: RegisterServicePayload) => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const record = await registerServicePayment(userId, payload);
      setServicePayments((prev) => [record, ...prev]);
      setSuccess("Pago de servicio registrado exitosamente");
      return record;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al registrar pago de servicio");
      throw e;
    } finally {
      setLoading(false);
    }
  }, [userId]);

  const addSocialData = useCallback(async (payload: RegisterSocialPayload) => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const record = await registerSocialData(userId, payload);
      setSocialData((prev) => [record, ...prev]);
      setSuccess("Red social registrada exitosamente");
      return record;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al registrar red social");
      throw e;
    } finally {
      setLoading(false);
    }
  }, [userId]);

  const addPurchase = useCallback(async (payload: RegisterPurchasePayload) => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const record = await registerPurchase(userId, payload);
      setPurchases((prev) => [record, ...prev]);
      setSuccess("Compra registrada exitosamente");
      return record;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al registrar compra");
      throw e;
    } finally {
      setLoading(false);
    }
  }, [userId]);

  const addDevice = useCallback(async (payload: RegisterDevicePayload) => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const record = await registerDevice(userId, payload);
      setDeviceData(record);
      setSuccess("Dispositivo registrado exitosamente");
      return record;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al registrar dispositivo");
      throw e;
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  return {
    servicePayments,
    socialData,
    purchases,
    deviceData,
    loading,
    error,
    success,
    addServicePayment,
    addSocialData,
    addPurchase,
    addDevice,
    reload: loadAll,
  };
}
