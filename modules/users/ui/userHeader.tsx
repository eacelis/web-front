// src/modules/user-profile/ui/components/UserHeader.tsx
"use client";

import React from "react";
import { useRouter } from "next/navigation";
import styles from "./index.module.css";

interface UserHeaderProps {
  name: string;
  avatar?: string;
}

const UserHeader: React.FC<UserHeaderProps> = ({ name, avatar }) => {
  const router = useRouter();

  const safeName = (name ?? "").trim();
  const safeAvatar = (avatar ?? "").trim();
  const [avatarFailed, setAvatarFailed] = React.useState(!safeAvatar);
  const initial = (safeName || "U").charAt(0).toUpperCase();

  React.useEffect(() => {
    setAvatarFailed(!safeAvatar);
  }, [safeAvatar]);

  return (
    <div className={styles["row-view"]}>
      <div className={styles["column2"]}>
        <div className={styles["view2"]}>
          <span className={styles["text"]}>Perfil Crediticio</span>
        </div>
        <div className={styles["view3"]}>
          <span className={styles["text2"]}>
            Revisa tu salud financiera y el desglose de tu puntaje.
          </span>
        </div>
      </div>
      <div className={styles["row-view2"]}>
        <div className={styles["view4"]}>
          <span className={styles["text3"]}>{safeName || "Usuario"}</span>
        </div>
        <button
          type="button"
          onClick={() => router.push("/user-profile/notifications")}
          className={styles["iconButton"]}
          aria-label="Ir a notificaciones"
          title="Notificaciones"
        >
          <BellIcon />
        </button>
        {avatarFailed ? (
          <div
            className={styles["image"]}
            style={{
              borderRadius: "50%",
              background: "linear-gradient(135deg, #22c55e, #16a34a)",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "#fff", fontWeight: 700, fontSize: 15, flexShrink: 0,
            }}
          >
            {initial}
          </div>
        ) : (
          <img
            src={safeAvatar}
            className={styles["image"]}
            alt="avatar"
            style={{ borderRadius: "50%", objectFit: "cover" }}
            onError={() => setAvatarFailed(true)}
          />
        )}
      </div>
    </div>
  );
};

export default UserHeader;

function BellIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <g
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M15 17H5.5C5.1 17 4.9 16.5 5.2 16.2L6 15.3V10C6 6.7 8.2 4 11.2 4C14.2 4 16.4 6.7 16.4 10V15.3L17.2 16.2C17.5 16.5 17.3 17 16.9 17H15" />
        <path d="M10 20C10.3 20.6 11 21 11.7 21C12.4 21 13.1 20.6 13.4 20" />
      </g>
    </svg>
  );
}
