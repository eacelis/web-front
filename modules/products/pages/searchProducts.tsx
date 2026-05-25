// src/modules/products/ui/SearchProducts.tsx
"use client";

import React, { useState } from "react";
import styles from '../ui/index.module.css';
import { useProductFilters } from "../hooks/useProductFilters";
import FiltersSidebar from "../ui/filterSidebar";
import ProductsHeader from "../ui/productsHeader";
import ProductsGrid from "../ui/productsGrid";
import Footer from "@/shared/ui/footer";
import { applyForCredit } from "@/modules/applications/services/applicationService";

interface SearchProductsProps {
  userName?: string;
  userScore?: number;
  userAvatar?: string;
  userId?: string;
}

const SearchProducts: React.FC<SearchProductsProps> = ({
  userName = "Juana Pérez",
  userScore = 742,
  userAvatar = "",
  userId = "",
}) => {
  const [applying, setApplying] = useState(false);
  const [applyMsg, setApplyMsg] = useState<string | null>(null);

  const {
    products,
    productTypes,
    companies,
    loading,
    totalProducts,
    selectedScore,
    minPrice,
    maxPrice,
    selectedProductTypes,
    selectedCompanies,
    searchTerm,
    sortBy,
    setSelectedScore,
    setMinPrice,
    setMaxPrice,
    setSearchTerm,
    setSortBy,
    toggleProductType,
    toggleCompany,
    clearFilters,
  } = useProductFilters({ initialScore: userScore });

  const handleApply = async (productId: string) => {
    if (!userId) {
      setApplyMsg("Debes iniciar sesión para solicitar un producto.");
      return;
    }

    const input = prompt("¿En cuántas cuotas deseas pagar? (1-36):", "12");
    if (!input) return;

    const installments = parseInt(input, 10);
    if (isNaN(installments) || installments < 1 || installments > 36) {
      setApplyMsg("El número de cuotas debe ser entre 1 y 36.");
      return;
    }

    setApplying(true);
    setApplyMsg(null);
    try {
      await applyForCredit({
        userId,
        techProductId: productId,
        installments,
      });
      setApplyMsg("¡Solicitud enviada con éxito! La empresa revisará tu solicitud.");
    } catch (err: any) {
      setApplyMsg(err?.message ?? "Error al enviar la solicitud. Intenta de nuevo.");
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className={styles["contain"]}>
      <div className={styles["view"]}>
        <div className={styles["row-view"]}>
          <FiltersSidebar
            selectedScore={selectedScore}
            onScoreChange={setSelectedScore}
            minPrice={minPrice}
            maxPrice={maxPrice}
            onMinPriceChange={setMinPrice}
            onMaxPriceChange={setMaxPrice}
            productTypes={productTypes}
            selectedProductTypes={selectedProductTypes}
            onProductTypeChange={toggleProductType}
            companies={companies}
            selectedCompanies={selectedCompanies}
            onCompanyChange={toggleCompany}
            onClearFilters={clearFilters}
          />
          
          <div className={styles["column7"]}>
            <ProductsHeader
              userName={userName}
              userScore={userScore}
              userAvatar={userAvatar}
              totalProducts={totalProducts}
              searchTerm={searchTerm}
              sortBy={sortBy}
              onSearchChange={setSearchTerm}
              onSearch={() => {}}
              onSortChange={setSortBy}
            />
            
            {applyMsg && (
              <div style={{
                padding: "0.85rem 1.2rem", margin: "0 0 1rem", borderRadius: "12px",
                fontWeight: 600, fontSize: "0.9rem",
                background: applyMsg.includes("éxito") ? "#EAFBF0" : "#FEF2F2",
                color: applyMsg.includes("éxito") ? "#0ACF53" : "#EF4444",
                border: `1px solid ${applyMsg.includes("éxito") ? "#BBF7D0" : "#FECACA"}`,
              }}>
                {applyMsg}
                <button
                  type="button"
                  onClick={() => setApplyMsg(null)}
                  style={{
                    float: "right", border: "none", background: "transparent",
                    cursor: "pointer", fontWeight: 700, color: "inherit", fontSize: "1rem",
                  }}
                >
                  ×
                </button>
              </div>
            )}

            <ProductsGrid
              products={products}
              loading={loading}
              onApply={handleApply}
              applying={applying}
            />
            
            <Footer />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SearchProducts;
