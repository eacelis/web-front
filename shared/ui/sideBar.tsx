// shared/ui/sideBar.tsx
"use client";

import React from "react";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { NavIcon } from "./navIcon";

import { useAuth } from "@/modules/auth/hooks/useAuth";


const ICON_PATHS = {
  logo: "/logo.png",
  menu: "/icon-menu.png",
  dashboard: "/icon-dashboard.png",
  search: "/icon-search.png",
  products: "/icon-products.png",
  documents: "/icon-documents.png",
  settings: "/icon-settings.png",
  clients: "/icon-users.png",
  users: "/icon-users.png",
  ia: "/icon-ia.png",
  notifications: "/icon-notifications.png",
  lightMode: "/icon-darkmode.png",
  signOut: "/icon-logout.png",
} as const;

export type Role = "cliente" | "empresa" | "admin";

export interface NavItem {
  iconSrc: keyof typeof ICON_PATHS;
  label: string;
  id: string;
  path: string;
  danger?: boolean;
}

export interface RoleConfig {
  label: string;
  badgeColor: string;
  mainItems: NavItem[];
}

export const ROLE_CONFIG: Record<Role, RoleConfig> = {
  cliente: {
    label: "Cliente",
    badgeColor: "bg-blue-500/20 text-blue-400",
    mainItems: [
      { id: "search", iconSrc: "search", label: "Buscar Productos", path: "/products" },
      { id: "dashboard", iconSrc: "dashboard", label: "Dashboard", path: "/user-profile" },
      { id: "products", iconSrc: "products", label: "Mis Productos", path: "/my-products" },
      { id: "openFinance", iconSrc: "ia", label: "Open Finance", path: "/user-profile/open-finance" },
      { id: "settings", iconSrc: "settings", label: "Configuraciones", path: "/user-profile/settings" },
    ],
  },
  empresa: {
    label: "Empresa",
    badgeColor: "bg-purple-500/20 text-purple-400",
    mainItems: [
      { id: "clients", iconSrc: "clients", label: "Mis Clientes", path: "/company/clients" },
      { id: "products", iconSrc: "products", label: "Mis Productos", path: "/company/dashboard" },
      { id: "settings", iconSrc: "settings", label: "Configuraciones", path: "/settings" },
    ],
  },
  admin: {
    label: "Admin",
    badgeColor: "bg-amber-500/20 text-amber-400",
    mainItems: [
{ id: "dashboard", iconSrc: "dashboard", label: "Dashboard", path: "/admin/dashboard" },
      { id: "users", iconSrc: "users", label: "Usuarios", path: "/admin/users" },
      { id: "empresas", iconSrc: "products", label: "Empresas", path: "/admin/empresas" },
      { id: "settings", iconSrc: "settings", label: "Configuración", path: "/admin/settings" },
      { id: "products", iconSrc: "products", label: "Productos", path: "/admin/products" },
    ],
  },
};


interface AsideSidebarProps {
  role?: Role;
  onNavigate?: (path: string) => void;
  onSignOut?: () => void;
  onToggleLightMode?: () => void;
  appName?: string;
  logoSrc?: string;
  className?: string;
}

export const Sidebar = ({
  role = "cliente",
  onNavigate,
  onSignOut,
  onToggleLightMode,
  appName = "Crédito Libre",
  logoSrc,
  className = "",
}: AsideSidebarProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const { logout } = useAuth();
  const config = ROLE_CONFIG[role];
  const resolvedLogoPath = logoSrc ?? ICON_PATHS.logo;

  const handleNavigation = (path: string) => {
    if (onNavigate) {
      onNavigate(path);
    } else {
      router.push(path);
    }
  };

  const handleSignOut = () => {
    if (onSignOut) {
      onSignOut();
    } else {
      logout();
    }
  };

  const isActive = (path: string) => {
    return pathname === path;
  };

  return (
    <div className={`flex flex-col w-[280px] h-full items-start gap-6 bg-gray-900 overflow-hidden border-r border-slate-800 ${className}`}>
      {/* Header con dos filas */}
      <div className="flex flex-col w-full p-6 gap-1">
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-3">
            <div className="flex w-10 h-10 items-center justify-center bg-green-500 rounded-xl overflow-hidden shrink-0">
              <Image
                src={resolvedLogoPath}
                alt="Logo"
                width={40}
                height={40}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
            </div>
            <span className="font-bold text-slate-50 text-xl leading-7 whitespace-nowrap">
              {appName}
            </span>
          </div>
          <button className="flex w-8 h-8 items-center justify-center rounded-lg hover:bg-slate-800 transition-colors">
            <NavIcon src={ICON_PATHS.menu} alt="Menú" className="w-[18px] h-3" />
          </button>
        </div>

        <div className="flex w-full items-center justify-start">
          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${config.badgeColor} ml-[3.25rem]`}>
            {config.label}
          </span>
        </div>
      </div>

      {/* Navegación principal */}
      <nav className="flex flex-col w-full items-start gap-1 px-4 flex-1">
        {config.mainItems.map((item: NavItem) => {
          const active = isActive(item.path);
          const iconPath = ICON_PATHS[item.iconSrc as keyof typeof ICON_PATHS];
          return (
            <button
              key={item.id}
              onClick={() => handleNavigation(item.path)}
              className={`
                flex items-center gap-3 w-full px-4 py-3 rounded-xl
                text-left transition-all duration-150
                ${
                  active
                    ? "bg-slate-800 text-white font-medium"
                    : "text-slate-300 hover:bg-slate-800/50 hover:text-slate-100"
                }
              `}
            >
              <Image src={iconPath} alt={item.label} width={20} height={20} className="flex-shrink-0" />
              <span className="text-base leading-6 whitespace-nowrap">
                {item.label}
              </span>
              {active && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-green-400" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Acciones inferiores */}
      <div className="flex flex-col w-full items-start gap-1 p-4 border-t border-slate-800">
        {role === "cliente" && (
          <button
            onClick={() => handleNavigation("/user-profile/notifications")}
            className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl transition-colors ${
              isActive("/user-profile/notifications")
                ? "bg-emerald-500/15 text-emerald-400"
                : "text-slate-300 hover:bg-slate-800/50 hover:text-slate-100"
            }`}
          >
            <NavIcon src={ICON_PATHS.notifications} alt="Notificaciones" />
            <span className="text-base leading-6">Notificaciones</span>
          </button>
        )}
        <button
          onClick={onToggleLightMode}
          className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-slate-300 hover:bg-slate-800/50 hover:text-slate-100 transition-colors"
        >
          <Image src={ICON_PATHS.lightMode} alt="Light mode" width={20} height={20} />
          <span className="text-base leading-6">Light mode</span>
        </button>
        <button
          onClick={handleSignOut}
          className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 transition-colors"
        >
          <Image src={ICON_PATHS.signOut} alt="Cerrar sesión" width={20} height={20} />
          <span className="text-base leading-6">Sign out</span>
        </button>
      </div>
    </div>
  );
};
