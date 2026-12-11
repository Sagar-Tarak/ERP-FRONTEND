import { createContext } from "react";
import type { AuthUser, FieldAccess, Permission } from "@/types";

export interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: AuthUser | null) => void;
  logout: () => void;
  can: (permission?: Permission) => boolean;
  canAny: (permissions: Permission[]) => boolean;
  canAll: (permissions: Permission[]) => boolean;
  getFieldAccess: (fieldKey: string) => FieldAccess;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
