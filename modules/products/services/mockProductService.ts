// src/modules/products/services/mockProductService.ts
// Este archivo puede ser útil para desarrollo mientras no tengas el backend listo

import { Product, ProductFilters, SearchProductsResponse, Company, ProductType } from "./productService";

// Datos mock para desarrollo
const mockProducts: Product[] = [
  {
    id: "1",
    name: "Préstamo Kueski",
    brand: "Kueski",
    company: "Kueski",
    description: "Préstamo personal rápido",
    type: "prestamo",
    minAmount: 1000,
    maxAmount: 20000,
    interestRate: 12.5,
    term: "Hasta 24 meses",
    benefits: ["Aprobación rápida", "Sin aval", "Desembolso inmediato"],
    requirements: ["INE", "Comprobante de ingresos", "Buen historial crediticio"],
    imageUrl: "https://storage.googleapis.com/tagjs-prod.appspot.com/v1/mzSgd5r7UR/qv6uns8v_expires_30_days.png",
    companyLogo: "https://storage.googleapis.com/tagjs-prod.appspot.com/v1/mzSgd5r7UR/li4dmi96_expires_30_days.png",
    scoreRequired: 650,
    isActive: true,
  },
  {
    id: "2",
    name: "Crédito Nómina",
    brand: "BBVA",
    company: "BBVA",
    description: "Crédito con descuento directo en nómina",
    type: "prestamo",
    minAmount: 10000,
    maxAmount: 750000,
    interestRate: 18.9,
    term: "Hasta 60 meses",
    benefits: ["Tasa preferencial", "Descuento vía nómina", "Sin comisión por apertura"],
    requirements: ["Nómina con BBVA", "Antigüedad mínima 6 meses", "Buen historial"],
    imageUrl: "https://storage.googleapis.com/tagjs-prod.appspot.com/v1/mzSgd5r7UR/kutp7x9i_expires_30_days.png",
    companyLogo: "https://storage.googleapis.com/tagjs-prod.appspot.com/v1/mzSgd5r7UR/box2_placeholder.png",
    scoreRequired: 700,
    isActive: true,
  },
  {
    id: "3",
    name: "Nómina Directa",
    brand: "Banorte",
    company: "Banorte",
    description: "Préstamo para clientes con nómina domiciliada",
    type: "prestamo",
    minAmount: 5000,
    maxAmount: 500000,
    interestRate: 15.0,
    term: "Hasta 48 meses",
    benefits: ["Seguro de vida incluido", "Banca móvil", "Cashback en compras"],
    requirements: ["Apertura de cuenta", "Nómina domiciliada", "Edad 18-65 años"],
    imageUrl: "https://storage.googleapis.com/tagjs-prod.appspot.com/v1/mzSgd5r7UR/iqs2a1qc_expires_30_days.png",
    companyLogo: "https://storage.googleapis.com/tagjs-prod.appspot.com/v1/mzSgd5r7UR/box2_placeholder.png",
    scoreRequired: 680,
    isActive: true,
  },
  {
    id: "4",
    name: "Tarjeta Platinum",
    brand: "American Express",
    company: "American Express",
    description: "Tarjeta de crédito premium con beneficios exclusivos",
    type: "tarjeta",
    minAmount: 0,
    maxAmount: 50000,
    interestRate: 45.0,
    term: "Pago mínimo mensual",
    benefits: ["Acceso a salas VIP", "Concierge 24/7", "Programa de recompensas"],
    requirements: ["Comprobante de ingresos > $50,000", "Historial crediticio excelente"],
    imageUrl: "https://storage.googleapis.com/tagjs-prod.appspot.com/v1/mzSgd5r7UR/sfo5hskk_expires_30_days.png",
    companyLogo: "https://storage.googleapis.com/tagjs-prod.appspot.com/v1/mzSgd5r7UR/4wmo54z0_expires_30_days.png",
    scoreRequired: 740,
    isActive: true,
  },
  {
    id: "5",
    name: "Tarjeta Nu",
    brand: "Nu Bank",
    company: "Nu Bank",
    description: "Tarjeta de crédito digital sin anualidad",
    type: "tarjeta",
    minAmount: 0,
    maxAmount: 30000,
    interestRate: 35.0,
    term: "Pago mínimo mensual",
    benefits: ["Sin anualidad", "App intuitiva", "Control total desde celular"],
    requirements: ["Mayor de 18 años", "RFC", "Historial crediticio básico"],
    imageUrl: "https://storage.googleapis.com/tagjs-prod.appspot.com/v1/mzSgd5r7UR/zo9mn7zb_expires_30_days.png",
    companyLogo: "https://storage.googleapis.com/tagjs-prod.appspot.com/v1/mzSgd5r7UR/j3pyu61o_expires_30_days.png",
    scoreRequired: 600,
    isActive: true,
  },
];

export const fetchProductsMock = (filters?: ProductFilters): Promise<SearchProductsResponse> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      let filteredProducts = [...mockProducts];
      
      if (filters?.score) {
        filteredProducts = filteredProducts.filter(p => p.scoreRequired <= filters.score!);
      }
      
      if (filters?.minPrice !== undefined) {
        filteredProducts = filteredProducts.filter(p => p.maxAmount >= filters.minPrice!);
      }
      
      if (filters?.maxPrice !== undefined) {
        filteredProducts = filteredProducts.filter(p => p.minAmount <= filters.maxPrice!);
      }
      
      if (filters?.productTypes && filters.productTypes.length > 0) {
        filteredProducts = filteredProducts.filter(p => filters.productTypes!.includes(p.type));
      }
      
      if (filters?.companies && filters.companies.length > 0) {
        filteredProducts = filteredProducts.filter(p => filters.companies!.includes(p.company));
      }
      
      if (filters?.searchTerm) {
        const term = filters.searchTerm.toLowerCase();
        filteredProducts = filteredProducts.filter(p => 
          p.name.toLowerCase().includes(term) || 
          p.company.toLowerCase().includes(term)
        );
      }
      
      resolve({
        products: filteredProducts,
        total: filteredProducts.length,
        page: 1,
        limit: filteredProducts.length,
      });
    }, 500);
  });
};

export const fetchProductTypesMock = (): Promise<ProductType[]> => {
  return Promise.resolve([
    { id: "tarjeta", name: "Tarjetas de Crédito", icon: "/icons/card.png", count: 2 },
    { id: "prestamo", name: "Préstamos Personales", icon: "/icons/loan.png", count: 3 },
    { id: "seguro", name: "Seguros", icon: "/icons/insurance.png", count: 0 },
    { id: "hipotecario", name: "Hipotecarios", icon: "/icons/mortgage.png", count: 0 },
  ]);
};

export const fetchCompaniesMock = (): Promise<Company[]> => {
  return Promise.resolve([
    { id: "1", name: "American Express", logo: "/logos/amex.png", rating: 4.5, activeProducts: 1 },
    { id: "2", name: "Nu Bank", logo: "/logos/nu.png", rating: 4.8, activeProducts: 1 },
    { id: "3", name: "Santander", logo: "/logos/santander.png", rating: 4.2, activeProducts: 1 },
    { id: "4", name: "BBVA", logo: "/logos/bbva.png", rating: 4.3, activeProducts: 1 },
    { id: "5", name: "Kueski", logo: "/logos/kueski.png", rating: 4.0, activeProducts: 1 },
    { id: "6", name: "Banorte", logo: "/logos/banorte.png", rating: 4.1, activeProducts: 1 },
  ]);
};