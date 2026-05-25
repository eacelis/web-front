// src/modules/auth/services/authService.ts

import usersData from '@/data/users.json';
import { fetcher } from '@/shared/services/https';

export interface User {
  id: string;
  name: string;
  email: string;
  role: "cliente" | "empresa" | "admin";
  avatar: string | null;
  createdAt: string;
  isActive: boolean;
  userProfile?: {
    score: number;
    scoreLevel: string;
    scorePercentile: number;
    totalIncome: number;
    savings: number;
    expenses: number;
    incomeVariation: number;
    savingsVariation: number;
    expensesVariation: number;
    lastUpdate: string;
  };
  companyProfile?: {
    name: string;
    rfc: string;
    industry: string;
    employees: number;
    foundedYear: number;
  };
  adminProfile?: {
    permissions: string[];
    level: string;
  };
}

export interface LoginCredentials {
  email: string;
  password: string;
  userType: "cliente" | "empresa" | "admin";
}

export interface LoginResponse {
  token: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: "cliente" | "empresa" | "admin";
    avatar?: string | null;
  };
  userData?: any;
}

export type DocumentType = "CC" | "CE" | "NIT" | "PPN";

export interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  documentType: DocumentType;
  documentNumber: string;
  birthDate: string;
  country: string;
  city?: string;
  address?: string;
  phone?: string;
  termsAccepted: boolean;
}

export interface RegisterResponse {
  token: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
}

type MockUser = User & {
  password: string;
};

const mockUsers = (usersData.users as MockUser[]);

// ============== FUNCIONES REALES CON API ==============

export const login = (credentials: LoginCredentials): Promise<LoginResponse> => {
  return fetcher<LoginResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({
      email: credentials.email,
      password: credentials.password,
    }),
  });
};

export const register = (data: RegisterData): Promise<RegisterResponse> => {
  return fetcher<RegisterResponse>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      password: data.password,
      documentType: data.documentType,
      documentNumber: data.documentNumber,
      birthDate: data.birthDate,
      country: data.country,
      city: data.city,
      address: data.address,
      phone: data.phone,
    }),
  });
};

// El backend no tiene endpoint de logout; se limpia la sesión en cliente
export const logout = (): Promise<void> => Promise.resolve();

// ── Empresa ────────────────────────────────────────────────────────────────

export interface EmpresaRegisterData {
  companyName: string;
  nit: string;
  email: string;
  password: string;
  representativeName: string;
  phone?: string;
  industry?: string;
  city?: string;
  address?: string;
  website?: string;
}

export interface EmpresaRegisterResponse {
  token: string;
  company: {
    id: string;
    companyName: string;
    name: string;
    email: string;
    role: string;
  };
}


export interface EmpresaLoginCredentials {
  email: string;
  password: string;
}

export const registerEmpresa = (data: EmpresaRegisterData): Promise<EmpresaRegisterResponse> =>
  fetcher<EmpresaRegisterResponse>("/api/empresas/auth/register", {
    method: "POST",
    body: JSON.stringify({
      nit: data.nit,
      name: data.companyName,
      email: data.email,
      password: data.password,
      contactName: data.representativeName,
      phone: data.phone,
    }),
  });

function normalizeLoginResponse(raw: unknown, role: "empresa" | "admin"): LoginResponse {
  const r = raw as Record<string, unknown>;

  // Extrae el token de cualquier campo común
  const token =
    (r.token as string) ??
    (r.access_token as string) ??
    (r.accessToken as string) ??
    "";

  // El usuario puede venir en r.user, r.company, r.empresa, r.admin o en la raíz
  const src = (r.user ?? r.company ?? r.empresa ?? r.admin ?? r) as Record<string, unknown>;

  const user: LoginResponse["user"] = {
    id:     String(src.id ?? r.id ?? ""),
    name:   String(src.name ?? src.companyName ?? src.firstName ?? src.email ?? ""),
    email:  String(src.email ?? r.email ?? ""),
    role,
    avatar: (src.avatar as string | null) ?? null,
  };

  return { token, user };
}

export const loginEmpresa = async (credentials: EmpresaLoginCredentials): Promise<LoginResponse> => {
  const raw = await fetcher<unknown>("/api/empresas/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });
  return normalizeLoginResponse(raw, "empresa");
};

export const loginAdmin = async (credentials: EmpresaLoginCredentials): Promise<LoginResponse> => {
  const raw = await fetcher<unknown>("/api/admin/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });
  return normalizeLoginResponse(raw, "admin");
};

// ============== FUNCIONES MOCK PARA DESARROLLO ==============

export const loginMock = (credentials: LoginCredentials): Promise<LoginResponse> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // Buscar usuario por email y rol
      const user = mockUsers.find(
        (u) => u.email.toLowerCase() === credentials.email.toLowerCase() && 
               u.role === credentials.userType &&
               u.isActive === true
      );
      
      if (user) {
        // Verificar contraseña
        if (user.password === credentials.password) {
          // Obtener datos específicos según el rol
          let userData = null;
          if (user.role === "cliente" && user.userProfile) {
            userData = user.userProfile;
          } else if (user.role === "empresa" && user.companyProfile) {
            userData = user.companyProfile;
          } else if (user.role === "admin" && user.adminProfile) {
            userData = user.adminProfile;
          }
          
          resolve({
            token: `mock-jwt-token-${user.id}-${Date.now()}`,
            user: {
              id: user.id,
              name: user.name,
              email: user.email,
              role: user.role,
              avatar: user.avatar,
            },
            userData,
          });
        } else {
          reject(new Error("Contraseña incorrecta"));
        }
      } else {
        reject(new Error(`No existe una cuenta con este correo y tipo de usuario`));
      }
    }, 800);
  });
};

export const registerMock = (data: RegisterData): Promise<RegisterResponse> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const existingUser = mockUsers.find(
        (u) => u.email.toLowerCase() === data.email.toLowerCase()
      );
      
      if (existingUser) {
        reject(new Error("Ya existe una cuenta con este correo electrónico"));
        return;
      }
      
      resolve({
        token: `mock-jwt-token-${Date.now()}`,
        user: {
          id: Date.now().toString(),
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
        },
      });
    }, 800);
  });
};

// Función para obtener el perfil completo del usuario después del login
export const getUserFullProfile = (userId: string): Promise<any> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const user = mockUsers.find((u) => u.id === userId);
      if (user) {
        if (user.role === "cliente" && user.userProfile) {
          resolve(user.userProfile);
        } else if (user.role === "empresa" && user.companyProfile) {
          resolve(user.companyProfile);
        } else {
          resolve({});
        }
      } else {
        reject(new Error("Usuario no encontrado"));
      }
    }, 500);
  });
};
