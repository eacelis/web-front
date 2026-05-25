// src/modules/products/services/productService.ts

import { fetcher } from '@/shared/services/https';

export interface Product {
  id: string;
  name: string;
  brand: string;
  company: string;
  type: string;
  minAmount: number;
  maxAmount: number;
  interestRate: number;
  term: string;
  benefits: string[];
  requirements: string[];
  description: string | null;
  imageUrl: string;
  companyLogo: string;
  scoreRequired: number;
  isActive: boolean;
}

export interface ProductType {
  id: string;
  name: string;
  icon: string;
  count: number;
}

export interface Company {
  id: string;
  name: string;
  logo: string;
  rating: number;
  activeProducts: number;
}

export interface ProductFilters {
  score?: number;
  minPrice?: number;
  maxPrice?: number;
  productTypes?: string[];
  companies?: string[];
  searchTerm?: string;
  sortBy?: string;
}

export interface SearchProductsResponse {
  products: Product[];
  total: number;
  page: number;
  limit: number;
}

const toQueryString = (filters?: ProductFilters) => {
  const params = new URLSearchParams();
  if (!filters) return "";

  if (typeof filters.score === "number") params.set("score", String(filters.score));
  if (typeof filters.minPrice === "number") params.set("minPrice", String(filters.minPrice));
  if (typeof filters.maxPrice === "number") params.set("maxPrice", String(filters.maxPrice));
  if (filters.searchTerm) params.set("searchTerm", filters.searchTerm);
  if (filters.sortBy) params.set("sortBy", filters.sortBy);
  if (filters.productTypes?.length) params.set("productTypes", filters.productTypes.join(","));
  if (filters.companies?.length) params.set("companies", filters.companies.join(","));

  const qs = params.toString();
  return qs ? `?${qs}` : "";
};

// ============== FUNCIONES REALES CON API ==============

// Backend real (según tu lista):
// - GET /api/products           -> lista productos
// - GET /api/products/:id       -> detalle
// No existen /types, /companies ni /search, así que filtramos en el front por ahora.
interface BackendTechProduct {
  id: string;
  name: string;
  brand: string;
  category: string;
  description: string | null;
  price: number;
  currency: string;
  isAvailable: boolean;
  imageUrl: string | null;
  sku: string | null;
  createdAt: string;
  company?: { id: string; name: string } | null;
}

const fetchAllProducts = async (): Promise<Product[]> => {
  const raw = await fetcher<BackendTechProduct[] | { data: BackendTechProduct[] }>("/api/products");
  const list = Array.isArray(raw) ? raw : (raw.data ?? []);
  return list.map((item) => ({
    id: item.id,
    name: item.name,
    brand: item.brand ?? "",
    company: item.company?.name ?? item.brand,
    type: item.category,
    minAmount: Math.round(item.price * 0.1),
    maxAmount: item.price,
    interestRate: 2.5,
    term: "12 meses",
    benefits: [],
    requirements: [],
    description: item.description ?? null,
    imageUrl: item.imageUrl ?? "",
    companyLogo: "",
    scoreRequired: 0,
    isActive: item.isAvailable,
  }));
};

export const fetchProducts = async (filters?: ProductFilters): Promise<SearchProductsResponse> => {
  const all = await fetchAllProducts();

  let products = all.slice();

  if (typeof filters?.score === "number") {
    products = products.filter((p) => p.scoreRequired <= filters.score!);
  }
  if (typeof filters?.minPrice === "number") {
    products = products.filter((p) => p.maxAmount >= filters.minPrice!);
  }
  if (typeof filters?.maxPrice === "number") {
    products = products.filter((p) => p.minAmount <= filters.maxPrice!);
  }
  if (filters?.searchTerm) {
    const term = filters.searchTerm.trim().toLowerCase();
    if (term) {
      products = products.filter((p) =>
        `${p.name} ${p.company} ${p.type}`.toLowerCase().includes(term)
      );
    }
  }
  if (filters?.productTypes?.length) {
    const set = new Set(filters.productTypes);
    products = products.filter((p) => set.has(p.type));
  }
  if (filters?.companies?.length) {
    const set = new Set(filters.companies);
    products = products.filter((p) => set.has(p.company));
  }

  if (filters?.sortBy) {
    switch (filters.sortBy) {
      case "price_asc":
        products.sort((a, b) => a.maxAmount - b.maxAmount);
        break;
      case "price_desc":
        products.sort((a, b) => b.maxAmount - a.maxAmount);
        break;
      case "rate_asc":
        products.sort((a, b) => a.interestRate - b.interestRate);
        break;
      case "rate_desc":
        products.sort((a, b) => b.interestRate - a.interestRate);
        break;
      default:
        break;
    }
  }

  return {
    products,
    total: products.length,
    page: 1,
    limit: products.length,
  };
};

export const fetchProductTypes = async (): Promise<ProductType[]> => {
  const all = await fetchAllProducts();
  const counts = new Map<string, number>();
  for (const p of all) counts.set(p.type, (counts.get(p.type) ?? 0) + 1);

  return Array.from(counts.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([type, count]) => ({
      id: type,
      name: type,
      icon: "📦",
      count,
    }));
};

export const fetchCompanies = async (): Promise<Company[]> => {
  const all = await fetchAllProducts();
  const counts = new Map<string, number>();
  for (const p of all) counts.set(p.company, (counts.get(p.company) ?? 0) + 1);

  return Array.from(counts.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, activeProducts]) => ({
      id: name,
      name,
      logo: "",
      rating: 0,
      activeProducts,
    }));
};

export const fetchProductById = async (id: string): Promise<Product> => {
  const raw = await fetcher<BackendTechProduct | { data: BackendTechProduct }>(`/api/products/${id}`);
  const item = "data" in raw ? (raw as { data: BackendTechProduct }).data : (raw as BackendTechProduct);
  return {
    id: item.id,
    name: item.name,
    brand: item.brand ?? "",
    company: item.company?.name ?? item.brand,
    type: item.category,
    minAmount: Math.round(item.price * 0.1),
    maxAmount: item.price,
    interestRate: 2.5,
    term: "12 meses",
    benefits: [],
    requirements: [],
    description: item.description ?? null,
    imageUrl: item.imageUrl ?? "",
    companyLogo: "",
    scoreRequired: 0,
    isActive: item.isAvailable,
  };
};

export interface UserProductItem {
  id: string;
  productId: string;
  productName: string;
  productImage: string | null;
  brand: string;
  category: string;
  price: number;
  status: "activo" | "pendiente" | "rechazado";
  appliedAt: string;
  approvedAmount?: number;
  balance?: number;
  nextPayment?: string;
  loanId?: string | null;
}

export interface UserProductsResponse {
  total: number;
  activos: number;
  totalBalance: number;
  totalApproved: number;
  products: UserProductItem[];
}

export const getUserMyProducts = async (userId: string): Promise<UserProductsResponse> => {
  return fetcher<UserProductsResponse>(`/api/products/user/${userId}/products`);
};

// ============== FUNCIONES REALES CON API ==============

// Mantener por compatibilidad con llamados viejos
export const fetchProductsFromAPI = async (): Promise<Product[]> => {
  const res = await fetchProducts();
  return res.products;
};

export const fetchProductByIdFromAPI = async (id: string): Promise<Product> => {
  return fetchProductById(id);
};

export const createProduct = async (data: Omit<Product, "id">): Promise<Product> => {
  return fetcher<Product>("/api/products", {
    method: "POST",
    body: JSON.stringify(data),
  });
};
