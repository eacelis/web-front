// src/modules/products/ui/components/CheckboxFilter.tsx
"use client";

import React from "react";
import styles from "@/modules/products/ui/index.module.css";

export interface CheckboxItem {
  id: string;
  name: string;
  count?: number;
  logo?: string;
  icon?: string;
}

interface CheckboxFilterProps {
  title: string;
  items: CheckboxItem[];
  selectedIds: string[];
  onItemChange: (id: string, checked: boolean) => void;
  showCount?: boolean;
  showIcon?: boolean;
  iconPosition?: "left" | "right";
  viewClasses?: {
    container?: string;
    title?: string;
    itemsContainer?: string;
    item?: string;
    selected?: string;
    unselected?: string;
    text?: string;
  };
}

const CheckboxFilter: React.FC<CheckboxFilterProps> = ({
  title,
  items,
  selectedIds,
  onItemChange,
  showCount = true,
  showIcon = false,
  iconPosition = "left",
  viewClasses = {},
}) => {
  const defaultClasses = {
    container: styles["column3"],
    title: styles["view9"],
    itemsContainer: styles["column6"],
    item: styles["row-view4"],
    selected: styles["view10"],
    unselected: styles["view11"],
    text: styles["text8"],
  };

  const mergedClasses = { ...defaultClasses, ...viewClasses };

  return (
    <div className={mergedClasses.container}>
      <div className={mergedClasses.title}>
        <span className={styles["text2"]}>{title}</span>
      </div>
      <div className={mergedClasses.itemsContainer}>
        {items.map((item) => {
          const isSelected = selectedIds.includes(item.id);
          const displayText = showCount && item.count !== undefined 
            ? `${item.name} (${item.count})` 
            : item.name;

          return (
            <label key={item.id} className={mergedClasses.item} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', width: '100%' }}>
              <input
                type="checkbox"
                checked={isSelected}
                onChange={(e) => onItemChange(item.id, e.target.checked)}
                style={{ 
                  width: '18px', 
                  height: '18px', 
                  marginRight: '12px',
                  cursor: 'pointer',
                  accentColor: '#22C55E'
                }}
              />
              <div className={isSelected ? mergedClasses.selected : mergedClasses.unselected}>
                <span className={mergedClasses.text}>
                  {displayText}
                </span>
              </div>
            </label>
          );
        })}
      </div>
    </div>
  );
};

export default CheckboxFilter;