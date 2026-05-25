// src/modules/products/ui/components/FiltersSidebar.tsx
"use client";

import React from "react";
import { Menu } from "lucide-react";
import Image from "next/image";
import styles from "./index.module.css";
import ScoreFilter from "./scoreFilter";
import PriceFilter from "./priceFilter";
import ProductTypeFilter from "./productTypeFilter";
import CompanyFilter from "./companyFilter";

interface FiltersSidebarProps {
  selectedScore: number;
  onScoreChange: (score: number) => void;
  minPrice: string;
  maxPrice: string;
  onMinPriceChange: (value: string) => void;
  onMaxPriceChange: (value: string) => void;
  productTypes: any[];
  selectedProductTypes: string[];
  onProductTypeChange: (typeId: string, checked: boolean) => void;
  companies: any[];
  selectedCompanies: string[];
  onCompanyChange: (companyName: string, checked: boolean) => void;
  onClearFilters: () => void;
}

const FiltersSidebar: React.FC<FiltersSidebarProps> = ({
  selectedScore,
  onScoreChange,
  minPrice,
  maxPrice,
  onMinPriceChange,
  onMaxPriceChange,
  productTypes,
  selectedProductTypes,
  onProductTypeChange,
  companies,
  selectedCompanies,
  onCompanyChange,
  onClearFilters,
}) => {
  return (
    <div className={styles["column"]}>
      <div className={styles["row-view2"]}>
        <div className={styles["row-view3"]}>
          <div style={{
            width: 40, height: 40, borderRadius: 12, overflow: "hidden",
            background: "#f0fdf4", display: "flex", alignItems: "center", justifyContent: "center",
            flexShrink: 0,
          }}>
            <Image src="/logo.png" alt="Crédito Libre" width={40} height={40} style={{ objectFit: "cover" }} />
          </div>
          <div className={styles["view2"]}>
            <span className={styles["text"]}>Crédito Libre</span>
          </div>
        </div>

        <div style={{
          width: 40, height: 40, borderRadius: 10, background: "#f1f5f9",
          display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
        }}>
          <Menu size={20} color="#475569" strokeWidth={1.8} />
        </div>
      </div>

      <div className={styles["column2"]}>
        <ScoreFilter selectedScore={selectedScore} onScoreChange={onScoreChange} />
        <PriceFilter
          minPrice={minPrice}
          maxPrice={maxPrice}
          onMinPriceChange={onMinPriceChange}
          onMaxPriceChange={onMaxPriceChange}
        />
        <ProductTypeFilter
          productTypes={productTypes}
          selectedTypes={selectedProductTypes}
          onTypeChange={onProductTypeChange}
        />
        <CompanyFilter
          companies={companies}
          selectedCompanies={selectedCompanies}
          onCompanyChange={onCompanyChange}
        />
        <button className={styles["button"]} onClick={onClearFilters}>
          <span className={styles["text9"]}>Limpiar filtros</span>
        </button>
      </div>
    </div>
  );
};

export default FiltersSidebar;
