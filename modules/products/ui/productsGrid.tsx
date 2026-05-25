// src/modules/products/ui/components/ProductsGrid.tsx
"use client";

import React from "react";
import styles from "./index.module.css";
import ProductCard from "./productCard";

interface Product {
  id: string;
  name: string;
  company: string;
  type?: string;
  imageUrl: string;
  maxAmount: number;
  interestRate: number;
  term: string;
  scoreRequired: number;
}

interface ProductsGridProps {
  products: Product[];
  loading: boolean;
  onApply: (productId: string) => void;
  applying?: boolean;
}

const ProductsGrid: React.FC<ProductsGridProps> = ({ products, loading, onApply, applying }) => {
  if (loading) {
    return <div className={styles["loading"]}>Cargando productos...</div>;
  }

  if (products.length === 0) {
    return <div className={styles["loading"]}>No se encontraron productos</div>;
  }

  return (
    <div className={styles["productsGrid"]}>
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onApply={onApply}
          disabled={applying}
        />
      ))}
    </div>
  );
};

export default ProductsGrid;