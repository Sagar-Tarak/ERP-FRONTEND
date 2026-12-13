import { createContext } from "react";
import type { AuthUser, FieldAccess, Permission } from "@/types";
import type { NavigationNode } from "@/config/navigation";

export interface AuthContextValue {
  accessError: string | null;
  retryAccess: () => void;
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: AuthUser | null) => void;
  logout: () => void;
  can: (permission?: Permission) => boolean;
  canAny: (permissions: Permission[]) => boolean;
  canAll: (permissions: Permission[]) => boolean;
  getFieldAccess: (fieldKey: string) => FieldAccess;
  navigation: NavigationNode[];
  isNavigationLoading: boolean;
  hasNavigationAccess: (key: string) => boolean;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
