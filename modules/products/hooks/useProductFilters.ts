// src/modules/products/hooks/useProductFilters.ts
"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { 
  fetchProducts, 
  fetchProductTypes, 
  fetchCompanies,
  Product, 
  ProductFilters, 
  ProductType, 
  Company 
} from "../services/productService";

interface UseProductFiltersProps {
  initialScore?: number;
}

interface UseProductFiltersReturn {
  // Estado
  products: Product[];
  productTypes: ProductType[];
  companies: Company[];
  loading: boolean;
  totalProducts: number;
  
  // Filtros
  filters: ProductFilters;
  selectedScore: number;
  minPrice: string;
  maxPrice: string;
  selectedProductTypes: string[];
  selectedCompanies: string[];
  searchTerm: string;
  sortBy: string;
  
  // Acciones
  setSelectedScore: (score: number) => void;
  setMinPrice: (value: string) => void;
  setMaxPrice: (value: string) => void;
  setSelectedProductTypes: (types: string[]) => void;
  setSelectedCompanies: (companies: string[]) => void;
  setSearchTerm: (term: string) => void;
  setSortBy: (sort: string) => void;
  toggleProductType: (typeId: string) => void;
  toggleCompany: (companyName: string) => void;
  clearFilters: () => void;
  loadProducts: () => Promise<void>;
  applyFilters: () => void;
}

export function useProductFilters({ 
  initialScore = 742, 
}: UseProductFiltersProps = {}): UseProductFiltersReturn {
  // Estados de datos
  const [products, setProducts] = useState<Product[]>([]);
  const [productTypes, setProductTypes] = useState<ProductType[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalProducts, setTotalProducts] = useState(0);
  
  // Estados de filtros
  const [selectedScore, setSelectedScore] = useState(initialScore);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [selectedProductTypes, setSelectedProductTypes] = useState<string[]>([]);
  const [selectedCompanies, setSelectedCompanies] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("price_asc");

  // Construir objeto de filtros
  const filters = useMemo<ProductFilters>(() => ({
    score: selectedScore,
    minPrice: minPrice ? parseFloat(minPrice) : undefined,
    maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
    productTypes: selectedProductTypes.length > 0 ? selectedProductTypes : undefined,
    companies: selectedCompanies.length > 0 ? selectedCompanies : undefined,
    searchTerm: searchTerm || undefined,
    sortBy,
  }), [selectedScore, minPrice, maxPrice, selectedProductTypes, selectedCompanies, searchTerm, sortBy]);

  // Cargar productos
  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetchProducts(filters);
      setProducts(response.products);
      setTotalProducts(response.total);
    } catch (error) {
      console.error("Error loading products:", error);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Cargar datos iniciales (tipos de producto y compañías)
  const loadInitialData = useCallback(async () => {
    try {
      const [types, companiesData] = await Promise.all([
        fetchProductTypes(),
        fetchCompanies()
      ]);
      setProductTypes(types);
      setCompanies(companiesData);
    } catch (error) {
      console.error("Error loading initial data:", error);
    }
  }, []);

  // Aplicar filtros (recargar productos)
  const applyFilters = useCallback(() => {
    loadProducts();
  }, [loadProducts]);

  // Toggle para tipo de producto
  const toggleProductType = useCallback((typeId: string) => {
    setSelectedProductTypes(prev => 
      prev.includes(typeId) 
        ? prev.filter(t => t !== typeId)
        : [...prev, typeId]
    );
  }, []);

  // Toggle para empresa
  const toggleCompany = useCallback((companyName: string) => {
    setSelectedCompanies(prev => 
      prev.includes(companyName) 
        ? prev.filter(c => c !== companyName)
        : [...prev, companyName]
    );
  }, []);

  // Limpiar todos los filtros
  const clearFilters = useCallback(() => {
    setMinPrice("");
    setMaxPrice("");
    setSelectedScore(initialScore);
    setSelectedProductTypes([]);
    setSelectedCompanies([]);
    setSearchTerm("");
    setSortBy("price_asc");
  }, [initialScore]);

  // Cargar datos iniciales al montar el componente
  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  // Cargar productos cuando los filtros cambien
  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  return {
    // Estado
    products,
    productTypes,
    companies,
    loading,
    totalProducts,
    
    // Filtros
    filters,
    selectedScore,
    minPrice,
    maxPrice,
    selectedProductTypes,
    selectedCompanies,
    searchTerm,
    sortBy,
    
    // Acciones
    setSelectedScore,
    setMinPrice,
    setMaxPrice,
    setSelectedProductTypes,
    setSelectedCompanies,
    setSearchTerm,
    setSortBy,
    toggleProductType,
    toggleCompany,
    clearFilters,
    loadProducts,
    applyFilters,
  };
}