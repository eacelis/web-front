// src/modules/user-profile/ui/components/CreditHistoryChart.tsx
"use client";

import React, { useState, useRef, useEffect } from "react";
import styles from "./index.module.css";

interface CreditHistoryChartProps {
  dates: string[];
  scores: number[];
}

const CreditHistoryChart: React.FC<CreditHistoryChartProps> = ({ dates, scores }) => {
  const [tooltip, setTooltip] = useState<{ x: number; y: number; value: string; show: boolean }>({
    x: 0,
    y: 0,
    value: '',
    show: false,
  });
  const [containerWidth, setContainerWidth] = useState(700);
  const containerRef = useRef<HTMLDivElement>(null);

  // Medir el ancho del contenedor para hacer el gráfico responsivo
  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.clientWidth);
      }
    };
    
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  if (!dates || !scores || scores.length === 0) {
    return (
      <div className={styles["chartContainer"]}>
        <div className={styles["chartTitle"]}>Evolución del Score Crediticio</div>
        <div style={{ textAlign: 'center', padding: '40px', color: '#94A3B8' }}>
          No hay datos disponibles para este período
        </div>
      </div>
    );
  }

  const maxScore = Math.max(...scores, 850);
  const minScore = Math.min(...scores, 300);
  const height = 280;
  const width = Math.max(containerWidth - 40, 400); // Ancho dinámico
  const padding = { top: 30, right: 30, bottom: 40, left: 45 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  const step = chartWidth / (dates.length - 1);
  
  const points = scores.map((score, index) => {
    const x = padding.left + index * step;
    const y = padding.top + chartHeight - ((score - minScore) / (maxScore - minScore)) * chartHeight;
    return { x, y, score, date: dates[index] };
  });
  
  const areaPoints = [
    { x: padding.left, y: padding.top + chartHeight },
    ...points,
    { x: padding.left + chartWidth, y: padding.top + chartHeight }
  ];
  
  const firstScore = scores[0];
  const lastScore = scores[scores.length - 1];
  const trend = lastScore - firstScore;
  const trendPercent = ((trend / firstScore) * 100).toFixed(1);
  
  const bestScore = Math.max(...scores);
  const worstScore = Math.min(...scores);
  const bestIndex = scores.indexOf(bestScore);
  const worstIndex = scores.indexOf(worstScore);
  
  // Determinar qué etiquetas del eje X mostrar (máximo 6 o según ancho)
  const labelIndices: number[] = [];
  const totalLabels = dates.length;
  const maxLabels = Math.min(Math.floor(width / 80), 6); // Etiquetas según ancho
  
  if (totalLabels <= maxLabels) {
    for (let i = 0; i < totalLabels; i++) {
      labelIndices.push(i);
    }
  } else {
    const stepLabels = Math.floor(totalLabels / (maxLabels - 1));
    for (let i = 0; i < totalLabels; i += stepLabels) {
      labelIndices.push(i);
    }
    if (!labelIndices.includes(totalLabels - 1)) {
      labelIndices.push(totalLabels - 1);
    }
  }
  
  return (
    <div className={styles["chartContainer"]} ref={containerRef}>
      <div className={styles["chartTitle"]}>
        Evolución del Score Crediticio
      </div>
      
      <div className={styles["chartSvgContainer"]}>
        <svg 
          width="100%" 
          height={height} 
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="xMidYMid meet"
          className={styles["chartSvg"]}
        >
          <rect width={width} height={height} fill="#FFFFFF" />
          
          {/* Líneas de cuadrícula horizontales con valores */}
          {[0, 1, 2, 3, 4].map((i) => {
            const y = padding.top + (i / 4) * chartHeight;
            const scoreValue = Math.round(maxScore - (i / 4) * (maxScore - minScore));
            return (
              <g key={`grid-h-${i}`}>
                <line
                  x1={padding.left}
                  y1={y}
                  x2={padding.left + chartWidth}
                  y2={y}
                  stroke="#E2E8F0"
                  strokeWidth="1"
                  strokeDasharray="5,5"
                />
                <text
                  x={padding.left - 8}
                  y={y + 4}
                  fontSize="10"
                  fill="#94A3B8"
                  textAnchor="end"
                >
                  {scoreValue}
                </text>
              </g>
            );
          })}
          
          {/* Área bajo la curva */}
          <polygon
            points={areaPoints.map(p => `${p.x},${p.y}`).join(' ')}
            fill="url(#gradientArea)"
            opacity="0.3"
          />
          
          <defs>
            <linearGradient id="gradientArea" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#22C55E" stopOpacity="0.3"/>
              <stop offset="100%" stopColor="#22C55E" stopOpacity="0"/>
            </linearGradient>
            <linearGradient id="gradientLine" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#22C55E"/>
              <stop offset="100%" stopColor="#16A34A"/>
            </linearGradient>
          </defs>
          
          {/* Línea del gráfico */}
          <polyline
            points={points.map(p => `${p.x},${p.y}`).join(' ')}
            fill="none"
            stroke="url(#gradientLine)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          
          {/* Puntos con efecto hover */}
          {points.map((point, index) => (
            <g 
              key={`point-${index}`}
              onMouseEnter={(e) => {
                const rect = (e.currentTarget as any).getBoundingClientRect();
                setTooltip({
                  x: point.x,
                  y: point.y - 15,
                  value: `${point.date}: ${point.score}`,
                  show: true,
                });
              }}
              onMouseLeave={() => setTooltip({ ...tooltip, show: false })}
            >
              <circle
                cx={point.x}
                cy={point.y}
                r="8"
                fill="white"
                stroke="#22C55E"
                strokeWidth="2"
                opacity="0.8"
              />
              <circle
                cx={point.x}
                cy={point.y}
                r="5"
                fill="#22C55E"
                stroke="white"
                strokeWidth="2"
                style={{ cursor: 'pointer' }}
              />
              <text
                x={point.x}
                y={point.y - 12}
                fontSize="9"
                fill="#0F172A"
                textAnchor="middle"
                fontWeight="500"
                style={{ pointerEvents: 'none' }}
              >
                {point.score}
              </text>
            </g>
          ))}
          
          {/* Etiquetas del eje X */}
          {labelIndices.map((index) => {
            const point = points[index];
            return (
              <text
                key={`xlabel-${index}`}
                x={point.x}
                y={padding.top + chartHeight + 20}
                textAnchor="middle"
                fontSize="10"
                fill="#64748B"
                fontWeight="500"
              >
                {point.date}
              </text>
            );
          })}
        </svg>
      </div>
      

      
      {/* Estadísticas */}
      <div className={styles["chartStats"]}>
        <div className={styles["chartStat"]}>
          <div className={styles["chartStatLabel"]}>Valor más alto</div>
          <div className={styles["chartStatValue"]}>{bestScore}</div>
          <div className={styles["chartStatTrend"]}>
            {bestIndex === scores.length - 1 ? 'Actual' : `Semana ${bestIndex + 1}`}
          </div>
        </div>
        <div className={styles["chartStat"]}>
          <div className={styles["chartStatLabel"]}>Valor más bajo</div>
          <div className={styles["chartStatValue"]}>{worstScore}</div>
          <div className={styles["chartStatTrend"]}>
            {worstIndex === 0 ? 'Inicio' : `Semana ${worstIndex + 1}`}
          </div>
        </div>
        <div className={styles["chartStat"]}>
          <div className={styles["chartStatLabel"]}>Tendencia</div>
          <div className={styles["chartStatValue"]}>
            {trend > 0 ? `+${trend}` : trend}
          </div>
          <div className={`${styles["chartStatTrend"]} ${trend > 0 ? styles["trendUp"] : trend < 0 ? styles["trendDown"] : ''}`}>
            {trend > 0 ? `↑ ${trendPercent}%` : trend < 0 ? `↓ ${Math.abs(parseFloat(trendPercent))}%` : 'Estable'}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreditHistoryChart;