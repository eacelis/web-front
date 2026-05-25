// src/modules/user-profile/ui/UserProfile.tsx
"use client";

import React from "react";
import styles from '../ui/index.module.css';
import { useAuth } from "@/modules/auth/hooks/useAuth";
import { useUserData } from "../hooks/useUserData";
import UserHeader from "../ui/userHeader";
import FinancialMetrics from "../ui/financialMetrics";
import ScoreCard from "../ui/scoreCard";
import CreditBreakdownComponent from "../ui/creditBreakdown";
import CreditHistoryHeader from "../ui/creditHistoryHeader";
import CreditHistoryChart from "../ui/creditHistoryChart";

interface UserProfileProps {
  userId: string;
}

const UserProfile: React.FC<UserProfileProps> = ({ userId }) => {
  const { user: authUser } = useAuth();
  const {
    userProfile,
    creditBreakdown,
    creditHistory,
    loading,
    error,
    downloading,
    selectedPeriod,
    handlePeriodChange,
    handleDownload,
    scoreLevelInfo,
    getVariationColor,
    getVariationSymbol,
    formatCurrency,
  } = useUserData({ userId });

  if (loading) {
    return <div className={styles["loading"]}>Cargando información del usuario...</div>;
  }

  if (!userProfile || !creditBreakdown || !creditHistory) {
    return (
      <div className={styles["error"]}>
        <div>Error al cargar los datos. Por favor intenta nuevamente.</div>
        {error ? (
          <div style={{ marginTop: 8, fontSize: 12, opacity: 0.85 }}>
            Detalle: {error}
          </div>
        ) : null}
        <div style={{ marginTop: 12 }}>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{
              padding: "8px 12px",
              borderRadius: 10,
              border: "1px solid #e2e8f0",
              background: "white",
              cursor: "pointer",
              fontWeight: 600,
            }}
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles["contain"]}>
      <div className={styles["view"]}>
        <div className={styles["column"]}>
          <UserHeader name={userProfile.name || authUser?.name || ""} avatar={userProfile.avatar} />

          <FinancialMetrics
            metrics={{
              income: { value: userProfile.totalIncome, variation: userProfile.incomeVariation },
              savings: { value: userProfile.savings, variation: userProfile.savingsVariation },
              expenses: { value: userProfile.expenses, variation: userProfile.expensesVariation }
            }}
            formatCurrency={formatCurrency}
          />

          <div className={styles["row-view6"]}>
            <ScoreCard
              score={userProfile.score}
              scoreLevel={userProfile.scoreLevel}
              scorePercentile={userProfile.scorePercentile}
              description={scoreLevelInfo?.description || ""}
              color={scoreLevelInfo?.color || "#22C55E"}
              bgColor={scoreLevelInfo?.bgColor || "#22C55E20"}
            />

            <CreditBreakdownComponent
              breakdown={creditBreakdown}
              lastUpdate={userProfile.lastUpdate}
            />
          </div>

          <div className={styles["column13"]}>
            <CreditHistoryHeader
              onDownload={handleDownload}
              onPeriodChange={handlePeriodChange}
              selectedPeriod={selectedPeriod}
              downloading={downloading}
            />
            <div className={styles["column14"]}>
              <CreditHistoryChart
                dates={creditHistory.dates}
                scores={creditHistory.scores}
              />
              <div className={styles["row-view13"]}>
                {creditHistory.dates.map((date, index) => (
                  <div 
                    key={index} 
                    className={index % 2 === 0 ? styles["view29"] : styles["view26"]}
                  >
                    <span className={styles["text22"]}>{date}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;