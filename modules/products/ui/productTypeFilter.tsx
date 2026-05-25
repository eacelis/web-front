// src/modules/products/ui/components/ProductTypeFilter.tsx
"use client";

import React from "react";
import styles from "./index.module.css";

interface ProductType {
  id: string;
  name: string;
  icon: string;
  count: number;
}

interface ProductTypeFilterProps {
  productTypes: ProductType[];
  selectedTypes: string[];
  onTypeChange: (typeId: string, checked: boolean) => void;
}

const ProductTypeFilter: React.FC<ProductTypeFilterProps> = ({
  productTypes,
  selectedTypes,
  onTypeChange,
}) => {
  return (
    <div className={styles["column3"]}>
      <div className={styles["view9"]}>
        <span className={styles["text2"]}>
          {"Tipo de Producto"}
        </span>
      </div>
      <div className={styles["column6"]}>
        {productTypes.map((type) => (
          <div key={type.id} className={styles["row-view4"]}>
            <input
              type="checkbox"
              id={`type-${type.id}`}
              checked={selectedTypes.includes(type.id)}
              onChange={(e) => onTypeChange(type.id, e.target.checked)}
              style={{ 
                width: '18px', 
                height: '18px', 
                marginRight: '12px',
                cursor: 'pointer',
                accentColor: '#22C55E'
              }}
            />

            <div className={styles[selectedTypes.includes(type.id) ? "view10" : "view11"]}>
              <span className={styles["text8"]}>
                {type.name} ({type.count})
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProductTypeFilter;