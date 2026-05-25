// src/modules/products/ui/components/Footer.tsx
"use client";

import React from "react";
import styles from "@/modules/products/ui/index.module.css";

const Footer: React.FC = () => {
  return (
    <div className={styles["row-view21"]}>
      <div className={styles["row-view3"]}>
        <img
          src={"https://storage.googleapis.com/tagjs-prod.appspot.com/v1/mzSgd5r7UR/7251qtxw_expires_30_days.png"} 
          className={styles["image8"]}
          alt="logo"
        />
        <div className={styles["view36"]}>
          <span className={styles["text11"]}>
            {"© 2024 Crédito Libre. Conexiones financieras seguras."}
          </span>
        </div>
      </div>
      <div className={styles["row-view8"]}>
        <div className={styles["view37"]}>
          <span className={styles["text11"]}>{"Privacidad"}</span>
        </div>
        <div className={styles["view38"]}>
          <span className={styles["text11"]}>{"Términos"}</span>
        </div>
        <div className={styles["view6"]}>
          <span className={styles["text11"]}>{"Contacto"}</span>
        </div>
      </div>
    </div>
  );
};

export default Footer;