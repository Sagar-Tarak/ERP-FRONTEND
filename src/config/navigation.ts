import type { LucideIcon } from "lucide-react";
import {
  Building2,
  CreditCard,
  LayoutDashboard,
  ScrollText,
  Settings,
  ToggleRight,
} from "lucide-react";
import { ROUTES } from "@/constants/routes";
import type { Permission } from "@/types";

export type NavWorkspace = "platform" | "company" | "both";

export interface NavItem {
  key: string;
  label: string;
  section?: string;
  workspace?: NavWorkspace;
  path?: string;
  icon?: LucideIcon;
  badge?: string | number;
  permission?: Permission;
  children?: NavItem[];
}

export const NAV_ITEMS: NavItem[] = [
  {
    key: "dashboard",
    label: "Dashboard",
    section: "Overview",
    workspace: "both",
    path: ROUTES.HOME,
    icon: LayoutDashboard,
  },
  {
    key: "companies",
    label: "Companies",
    section: "Platform",
    workspace: "platform",
    path: ROUTES.COMPANIES,
    icon: Building2,
    permission: "companies:read",
  },
  {
    key: "plans",
    label: "Plans & Billing",
    section: "Platform",
    workspace: "platform",
    path: ROUTES.PLANS,
    icon: CreditCard,
    permission: "plans:read",
  },
  {
    key: "feature-flags",
    label: "Feature Flags",
    section: "Platform",
    workspace: "platform",
    path: ROUTES.FEATURE_FLAGS,
    icon: ToggleRight,
    permission: "features:read",
  },
  {
    key: "audit-logs",
    label: "Audit Logs",
    section: "Platform",
    workspace: "platform",
    path: ROUTES.AUDIT_LOGS,
    icon: ScrollText,
    permission: "audit:read",
  },
  {
    key: "company-settings",
    label: "Company Settings",
    section: "Administration",
    workspace: "company",
    path: ROUTES.COMPANY_SETTINGS,
    icon: Settings,
  },
];

export function filterNavByPermission(
  items: NavItem[],
  can: (permission?: Permission) => boolean,
  isSuperAdmin = false,
): NavItem[] {
  return items.reduce<NavItem[]>((acc, item) => {
    const workspace = item.workspace ?? "both";
    if (workspace === "platform" && !isSuperAdmin) return acc;
    if (workspace === "company" && isSuperAdmin) return acc;
    if (!can(item.permission)) return acc;

    if (item.children) {
      const visibleChildren = filterNavByPermission(item.children, can, isSuperAdmin);
      if (visibleChildren.length === 0) return acc;
      acc.push({ ...item, children: visibleChildren });
      return acc;
    }

    acc.push(item);
    return acc;
  }, []);
}
