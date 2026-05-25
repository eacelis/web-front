// src/modules/user-profile/ui/components/CreditBreakdown.tsx
"use client";

import React from "react";
import styles from "./index.module.css";

interface CreditBreakdownProps {
  breakdown: {
    paymentHistory: {
      percentage: number;
      label: string;
      status: string;
    };
    creditUsage: {
      percentage: number;
      label: string;
      status: string;
    };
    accountAge: {
      years: number;
      label: string;
      status: string;
    };
  };
  lastUpdate: string;
}

const CreditBreakdownComponent: React.FC<CreditBreakdownProps> = ({ breakdown, lastUpdate }) => {
  return (
    <div className={styles["column8"]}>
      <div className={styles["row-view7"]}>
        <div className={styles["view15"]}>
          <span className={styles["text12"]}>
            {"Desglose Detallado"}
          </span>
        </div>
        <button className={styles["button3"]} onClick={() => alert("Ver detalles actualizados")}>
          <span className={styles["text16"]}>
            {`Actualizado: ${lastUpdate}`}
          </span>
        </button>
      </div>
      <div className={styles["column9"]}>
        {/* Historial de pagos */}
        <div className={styles["column10"]}>
          <div className={styles["row-view8"]}>
            <div className={styles["column11"]}>
              <div className={styles["view16"]}>
                <span className={styles["text17"]}>
                  {"Historial de pagos"}
                </span>
              </div>
              <div className={styles["view17"]}>
                <span className={styles["text7"]}>
                  {breakdown.paymentHistory.label}
                </span>
              </div>
            </div>
            <div className={styles["view18"]}>
              <span 
                className={styles["text18"]}
                style={{ color: breakdown.paymentHistory.status === "Excelente" ? "#22C55E" : "#F59E0B" }}
              >
                {`${breakdown.paymentHistory.status} (${breakdown.paymentHistory.percentage}%)`}
              </span>
            </div>
          </div>
          <div className={styles["view19"]}>
            <div 
              className={styles["box"]}
              style={{ 
                width: `${breakdown.paymentHistory.percentage}%`,
                background: breakdown.paymentHistory.status === "Excelente" ? "#22C55E" : "#F59E0B"
              }}
            />
          </div>
        </div>

        {/* Uso de crédito */}
        <div className={styles["column10"]}>
          <div className={styles["row-view9"]}>
            <div className={styles["column12"]}>
              <div className={styles["view20"]}>
                <span className={styles["text17"]}>
                  {"Uso de crédito"}
                </span>
              </div>
              <div className={styles["view21"]}>
                <span className={styles["text7"]}>
                  {breakdown.creditUsage.label}
                </span>
              </div>
            </div>
            <div className={styles["view18"]}>
              <span 
                className={styles["text18"]}
                style={{ color: breakdown.creditUsage.percentage <= 30 ? "#22C55E" : "#F59E0B" }}
              >
                {`${breakdown.creditUsage.status} (${breakdown.creditUsage.percentage}%)`}
              </span>
            </div>
          </div>
          <div className={styles["view22"]}>
            <div 
              className={styles["box2"]}
              style={{ 
                width: `${breakdown.creditUsage.percentage}%`,
                background: breakdown.creditUsage.percentage <= 30 ? "#22C55E" : "#F59E0B"
              }}
            />
          </div>
        </div>

        {/* Edad de las cuentas */}
        <div className={styles["column10"]}>
          <div className={styles["row-view9"]}>
            <div className={styles["column12"]}>
              <div className={styles["view23"]}>
                <span className={styles["text17"]}>
                  {"Edad de las cuentas"}
                </span>
              </div>
              <div className={styles["view24"]}>
                <span className={styles["text7"]}>
                  {breakdown.accountAge.label}
                </span>
              </div>
            </div>
            <div className={styles["view18"]}>
              <span 
                className={styles["text18"]}
                style={{ color: breakdown.accountAge.years >= 5 ? "#22C55E" : "#F59E0B" }}
              >
                {`${breakdown.accountAge.status} (${breakdown.accountAge.years} años)`}
              </span>
            </div>
          </div>
          <div className={styles["view22"]}>
            <div 
              className={styles["box3"]}
              style={{ 
                width: `${Math.min((breakdown.accountAge.years / 10) * 100, 100)}%`,
                background: breakdown.accountAge.years >= 5 ? "#22C55E" : "#F59E0B"
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreditBreakdownComponent;