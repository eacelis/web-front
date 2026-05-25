// src/modules/user-profile/ui/components/CreditHistoryHeader.tsx
"use client";

import React from "react";
import styles from "./index.module.css";

interface CreditHistoryHeaderProps {
  onDownload: () => void;
  onPeriodChange: (period: string) => void;
  selectedPeriod: string;
  downloading: boolean;
}

const CreditHistoryHeader: React.FC<CreditHistoryHeaderProps> = ({
  onDownload,
  onPeriodChange,
  selectedPeriod,
  downloading
}) => {
  return (
    <div className={styles["row-view10"]}>
      <div className={styles["view25"]}>
        <span className={styles["text19"]}>
          {"Historial Crediticio"}
        </span>
      </div>
      <div className={styles["row-view11"]}>
        <button 
          className={styles["row-view12"]}
          onClick={onDownload}
          disabled={downloading}
        >
          <img
            src={"https://storage.googleapis.com/tagjs-prod.appspot.com/v1/mzSgd5r7UR/6mqm0xno_expires_30_days.png"} 
            className={styles["image3"]}
            alt="icon"
          />
          <div className={styles["view26"]}>
            <span className={styles["text20"]}>
              {downloading ? "Descargando..." : "Descargar Historial"}
            </span>
          </div>
        </button>
        <div className={styles["view27"]}
          style={{
            backgroundImage: 'url(https://storage.googleapis.com/tagjs-prod.appspot.com/v1/mzSgd5r7UR/6zjxs4n5_expires_30_days.png)',
          }}
        >
          <select 
            className={styles["periodSelect"]}
            value={selectedPeriod}
            onChange={(e) => onPeriodChange(e.target.value)}
          >
            <option value="week">Última semana</option>
            <option value="month">Último mes</option>
            <option value="year">Último año</option>
          </select>
        </div>
      </div>
    </div>
  );
};

export default CreditHistoryHeader;