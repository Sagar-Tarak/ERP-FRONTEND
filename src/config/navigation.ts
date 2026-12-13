import {
  Building2,
  ClipboardList,
  CreditCard,
  Database,
  FileText,
  LayoutDashboard,
  MessagesSquare,
  PackageCheck,
  Receipt,
  ScrollText,
  Settings,
  ToggleRight,
  type LucideIcon,
} from "lucide-react";

export interface NavigationNode {
  key: string;
  label: string;
  route?: string;
  icon?: string | null;
  section?: string;
  badge?: string | number | null;
  children?: NavigationNode[];
}

export interface NavItem extends NavigationNode {
  path?: string;
  iconComponent?: LucideIcon;
  children?: NavItem[];
}

export interface NavigationResponse {
  navigation: NavigationNode[];
}

export function toNavItems(items: NavigationNode[]): NavItem[] {
  return items.map((item) => ({
    ...item,
    path: item.route,
    iconComponent: resolveIcon(item.icon),
    children: item.children ? toNavItems(item.children) : undefined,
  }));
}

const ICONS: Record<string, LucideIcon> = {
  Building2,
  ClipboardList,
  CreditCard,
  Database,
  FileText,
  LayoutDashboard,
  MessagesSquare,
  PackageCheck,
  Receipt,
  ScrollText,
  Settings,
  ToggleRight,
};
export function resolveIcon(name?: string | null): LucideIcon | undefined {
  return name ? ICONS[name] : undefined;
}

export function findNavigationItem(
  items: NavigationNode[],
  key: string,
): NavigationNode | undefined {
  for (const item of items) {
    if (item.key === key) return item;
    const match = item.children && findNavigationItem(item.children, key);
    if (match) return match;
  }
  return undefined;
}
