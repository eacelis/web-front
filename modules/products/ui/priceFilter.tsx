// src/modules/products/ui/components/PriceFilter.tsx
"use client";

import React from "react";
import styles from "./index.module.css";

interface PriceFilterProps {
  minPrice: string;
  maxPrice: string;
  onMinPriceChange: (value: string) => void;
  onMaxPriceChange: (value: string) => void;
}

const PriceFilter: React.FC<PriceFilterProps> = ({
  minPrice,
  maxPrice,
  onMinPriceChange,
  onMaxPriceChange,
}) => {
  return (
    <div className={styles["column3"]}>
      <div className={styles["view8"]}>
        <span className={styles["text2"]}>
          {"¿Cuánto necesitas?"}
        </span>
      </div>
      <div className={styles["row-view5"]}>
        <div className={styles["column5"]}>
          <span className={styles["text6"]}>{"Desde"}</span>
          <input
            type="number"
            placeholder={"$0"}
            value={minPrice}
            onChange={(event) => onMinPriceChange(event.target.value)}
            className={styles["input"]}
          />
        </div>
        <div className={styles["column5"]}>
          <span className={styles["text7"]}>{"Hasta"}</span>
          <input
            type="number"
            placeholder={"$50,000+"}
            value={maxPrice}
            onChange={(event) => onMaxPriceChange(event.target.value)}
            className={styles["input"]}
          />
        </div>
      </div>
      <div className={styles["priceHint"]}>
        <small>Te mostraremos productos que pueden prestarte dentro de este rango</small>
      </div>
    </div>
  );
};

export default PriceFilter;