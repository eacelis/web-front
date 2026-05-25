// src/modules/products/ui/components/CompanyFilter.tsx
"use client";

import React from "react";
import styles from "./index.module.css";

interface Company {
  id: string;
  name: string;
  logo: string;
  rating: number;
  activeProducts: number;
}

interface CompanyFilterProps {
  companies: Company[];
  selectedCompanies: string[];
  onCompanyChange: (companyName: string, checked: boolean) => void;
}

const CompanyFilter: React.FC<CompanyFilterProps> = ({
  companies,
  selectedCompanies,
  onCompanyChange,
}) => {
  return (
    <div className={styles["column3"]}>
      <div className={styles["view14"]}>
        <span className={styles["text2"]}>
          {"Empresa"}
        </span>
      </div>
      <div className={styles["column6"]}>
        {companies.map((company) => (
          <div key={company.id} className={styles["row-view4"]}>
            <input
              type="checkbox"
              id={`company-${company.id}`}
              checked={selectedCompanies.includes(company.name)}
              onChange={(e) => onCompanyChange(company.name, e.target.checked)}
              style={{ 
                width: '18px', 
                height: '18px', 
                marginRight: '12px',
                cursor: 'pointer',
                accentColor: '#22C55E'
              }}
            />
           
            <div className={styles[selectedCompanies.includes(company.name) ? "view15" : "view18"]}>
              <span className={styles["text8"]}>
                {company.name}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CompanyFilter;