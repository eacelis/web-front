// src/modules/user-profile/ui/components/ScoreCard.tsx
"use client";

import React from "react";
import styles from "./index.module.css";

interface ScoreCardProps {
  score: number;
  scoreLevel: string;
  scorePercentile: number;
  description: string;
  color: string;
  bgColor: string;
}

const ScoreCard: React.FC<ScoreCardProps> = ({
  score,
  scoreLevel,
  scorePercentile,
  description,
  color,
  bgColor
}) => {
  return (
    <div className={styles["column6"]}>
      <div className={styles["view11"]}>
        <span className={styles["text12"]}>
          {"Score Crediticio"}
        </span>
      </div>
      <div 
        className={styles["view12"]}
        style={{
          backgroundImage: 'none',
          backgroundColor: bgColor,
        }}
      >
        <div className={styles["scoreOuterCircle"]}>
          <div 
            className={styles["scoreCircle"]}
            style={{ 
              backgroundColor: "white",
              border: `4px solid ${color}`
            }}
          >
            <span className={styles["scoreNumber"]}>
              {score}
            </span>
            <span 
              className={styles["scoreLevel"]}
              style={{ color: color }}
            >
              {scoreLevel}
            </span>
          </div>
        </div>
      </div>
      <div className={styles["view14"]}>
        <span className={styles["text15"]}>
          {`Tu puntaje está por encima del ${scorePercentile}% de la población activa. ${description}`}
        </span>
      </div>
    </div>
  );
};

export default ScoreCard;