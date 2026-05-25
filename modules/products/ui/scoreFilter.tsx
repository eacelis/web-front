// src/modules/products/ui/components/ScoreFilter.tsx
"use client";

import React from "react";
import styles from "./index.module.css";

interface ScoreFilterProps {
  selectedScore: number;
  onScoreChange: (score: number) => void;
}

const ScoreFilter: React.FC<ScoreFilterProps> = ({ selectedScore, onScoreChange }) => {
  const getScoreMessage = (score: number) => {
    if (score >= 700) return "Excelente";
    if (score >= 600) return "Bueno";
    if (score >= 500) return "Regular";
    return "Mejorable";
  };

  const getScoreColor = (score: number) => {
    if (score >= 700) return "#22C55E";
    if (score >= 600) return "#F59E0B";
    if (score >= 500) return "#F97316";
    return "#EF4444";
  };

  const handleScoreSliderChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newScore = parseInt(event.target.value);
    onScoreChange(newScore);
  };

  const handleScoreQuickSelect = (score: number) => {
    onScoreChange(score);
  };

  return (
    <div className={styles["column3"]}>
      <div className={styles["view3"]}>
        <span className={styles["text2"]}>
          {"Filtro por Score Crediticio"}
        </span>
      </div>

      <div className={styles["scoreContainer"]}>
        <div className={styles["scoreValue"]}>
          <span className={styles["scoreNumber"]}>{selectedScore}</span>
          <span className={styles["scoreBadge"]} style={{ backgroundColor: getScoreColor(selectedScore) }}>
            {getScoreMessage(selectedScore)}
          </span>
        </div>

        <input
          type="range"
          min="300"
          max="850"
          step="1"
          value={selectedScore}
          onChange={handleScoreSliderChange}
          className={styles["scoreSlider"]}
          style={{
            background: `linear-gradient(to right, ${getScoreColor(selectedScore)} 0%, ${getScoreColor(selectedScore)} ${((selectedScore - 300) / 550) * 100}%, #E2E8F0 ${((selectedScore - 300) / 550) * 100}%, #E2E8F0 100%)`
          }}
        />

        <div className={styles["scoreMarks"]}>
          <span>300</span>
          <span>500</span>
          <span>700</span>
          <span>850</span>
        </div>
      </div>

      <div className={styles["scoreQuickSelect"]}>
        <button 
          className={`${styles["scoreButton"]} ${selectedScore === 300 ? styles["active"] : ""}`}
          onClick={() => handleScoreQuickSelect(300)}
        >
          300
        </button>
        <button 
          className={`${styles["scoreButton"]} ${selectedScore === 742 ? styles["active"] : ""}`}
          onClick={() => handleScoreQuickSelect(742)}
        >
          742+
        </button>
        <button 
          className={`${styles["scoreButton"]} ${selectedScore === 850 ? styles["active"] : ""}`}
          onClick={() => handleScoreQuickSelect(850)}
        >
          850
        </button>
      </div>

      <div className={styles["scoreHint"]}>
        <span className={styles["text5"]}>
          {`Mostrando productos para score ${getScoreMessage(selectedScore)}. Los productos requieren un score mínimo de ${selectedScore} o menos.`}
        </span>
      </div>
    </div>
  );
};

export default ScoreFilter;