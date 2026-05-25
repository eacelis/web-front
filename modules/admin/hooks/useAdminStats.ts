"use client";

import { useState, useEffect, useCallback } from "react";
import {
  getDashboardStats,
  listClients,
  listCompanies,
  toggleUserActive,
  toggleCompanyActive,
  DashboardStats,
  AdminUser,
} from "../services/adminService";

export function useAdminStats() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getDashboardStats();
      setStats(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al cargar estadísticas");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return { stats, loading, error, refetch: fetchStats };
}

export function useAdminUsers() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUsers = useCallback(
    async (page: number, pageSize: number, search?: string, roleFilter?: string) => {
      setLoading(true);
      setError(null);
      try {
        if (roleFilter === "empresa") {
          const res = await listCompanies(page, pageSize, search);
          setUsers(res.data);
          setTotal(res.total);
          setTotalPages(res.totalPages);
        } else if (roleFilter === "cliente") {
          const res = await listClients(page, pageSize, search);
          setUsers(res.data);
          setTotal(res.total);
          setTotalPages(res.totalPages);
        } else {
          const [clientsRes, companiesRes] = await Promise.all([
            listClients(page, 50, search),
            listCompanies(page, 50, search),
          ]);
          const all = [...clientsRes.data, ...companiesRes.data].sort(
            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
          const start = (page - 1) * pageSize;
          const paged = all.slice(start, start + pageSize);
          setUsers(paged);
          setTotal(clientsRes.total + companiesRes.total);
          setTotalPages(Math.ceil((clientsRes.total + companiesRes.total) / pageSize));
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Error al cargar usuarios");
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const toggleActive = useCallback(async (id: string, role: "cliente" | "empresa") => {
    const result =
      role === "empresa" ? await toggleCompanyActive(id) : await toggleUserActive(id);
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, isActive: result.isActive } : u))
    );
    return result;
  }, []);

  return { users, total, totalPages, loading, error, fetchUsers, toggleActive };
}