import { useMemo, useState } from "react";
import { NavLink, useLocation } from "react-router";
import {
  ChevronDown,
  ChevronRight,
  Layers,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { filterNavByPermission, NAV_ITEMS, type NavItem } from "@/config/navigation";
import { APP_NAME } from "@/constants";
import { useAuth } from "@/hooks";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/stores";

function filterNavByQuery(items: NavItem[], query: string): NavItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return items;

  return items.reduce<NavItem[]>((acc, item) => {
    if (item.children) {
      const matchingChildren = item.children.filter((c) => c.label.toLowerCase().includes(q));
      if (item.label.toLowerCase().includes(q) || matchingChildren.length > 0) {
        acc.push({
          ...item,
          children: matchingChildren.length > 0 ? matchingChildren : item.children,
        });
      }
      return acc;
    }
    if (item.label.toLowerCase().includes(q)) {
      acc.push(item);
    }
    return acc;
  }, []);
}

function groupBySection(items: NavItem[]): Array<{ section: string; items: NavItem[] }> {
  const groups = new Map<string, NavItem[]>();
  for (const item of items) {
    const key = item.section ?? "Workspace";
    const list = groups.get(key);
    if (list) {
      list.push(item);
    } else {
      groups.set(key, [item]);
    }
  }
  return Array.from(groups.entries()).map(([section, sectionItems]) => ({
    section,
    items: sectionItems,
  }));
}

function SidebarLeafLink({
  item,
  collapsed,
  onNavigate,
}: {
  item: NavItem;
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  if (!item.path) return null;
  const Icon = item.icon;

  const link = (
    <NavLink
      to={item.path}
      end={item.path === "/"}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          "group relative flex h-9 items-center rounded-lg text-[13px] transition-all duration-150",
          collapsed ? "justify-center px-2" : "gap-2.5 px-3",
          isActive
            ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
            : "font-normal text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
        )
      }
    >
      {({ isActive }) => (
        <>
          {isActive && !collapsed ? (
            <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-sidebar-primary" />
          ) : null}
          {Icon ? (
            <Icon
              className={cn(
                "h-[17px] w-[17px] shrink-0 transition-colors",
                isActive
                  ? "text-sidebar-primary"
                  : "text-muted-foreground group-hover:text-sidebar-foreground",
              )}
            />
          ) : null}
          {collapsed ? null : <span className="flex-1 truncate">{item.label}</span>}
          {!collapsed && item.badge !== undefined ? (
            <Badge
              variant="secondary"
              className="h-4 min-w-4 px-1.5 text-[10px] font-medium tabular-nums"
            >
              {item.badge}
            </Badge>
          ) : null}
        </>
      )}
    </NavLink>
  );

  if (!collapsed) return link;

  return (
    <Tooltip>
      <TooltipTrigger asChild>{link}</TooltipTrigger>
      <TooltipContent side="right" className="flex items-center gap-2">
        <span>{item.label}</span>
        {item.badge !== undefined ? (
          <Badge variant="secondary" className="h-4 px-1 text-[10px]">
            {item.badge}
          </Badge>
        ) : null}
      </TooltipContent>
    </Tooltip>
  );
}

function SidebarGroup({
  item,
  collapsed,
  forceExpanded,
  onNavigate,
}: {
  item: NavItem;
  collapsed: boolean;
  forceExpanded: boolean;
  onNavigate?: () => void;
}) {
  const location = useLocation();
  const hasActiveChild = item.children?.some((c) => c.path === location.pathname) ?? false;
  const [open, setOpen] = useState(hasActiveChild);
  const isOpen = forceExpanded || open;
  const Icon = item.icon;

  if (collapsed) {
    return (
      <DropdownMenu>
        <Tooltip>
          <TooltipTrigger asChild>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label={item.label}
                className={cn(
                  "flex h-9 w-full items-center justify-center rounded-lg text-sm transition-colors",
                  hasActiveChild
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
                )}
              >
                {Icon ? <Icon className="h-[17px] w-[17px] shrink-0" /> : null}
              </button>
            </DropdownMenuTrigger>
          </TooltipTrigger>
          <TooltipContent side="right">{item.label}</TooltipContent>
        </Tooltip>
        <DropdownMenuContent side="right" align="start" className="w-56">
          <DropdownMenuLabel className="text-xs text-muted-foreground">
            {item.label}
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          {item.children?.map((child) =>
            child.path ? (
              <DropdownMenuItem key={child.key} asChild>
                <NavLink
                  to={child.path}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    cn(isActive && "bg-accent font-medium text-accent-foreground")
                  }
                >
                  {child.label}
                </NavLink>
              </DropdownMenuItem>
            ) : null,
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "flex h-9 w-full items-center justify-between rounded-lg px-3 text-[13px] transition-colors",
          hasActiveChild
            ? "font-medium text-sidebar-foreground"
            : "font-normal text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
        )}
      >
        <span className="flex items-center gap-2.5">
          {Icon ? (
            <Icon
              className={cn(
                "h-[17px] w-[17px] shrink-0",
                hasActiveChild ? "text-sidebar-primary" : "text-muted-foreground",
              )}
            />
          ) : null}
          <span className="truncate">{item.label}</span>
        </span>
        {isOpen ? (
          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
        ) : (
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
        )}
      </button>

      {isOpen && item.children ? (
        <div className="mt-1 ml-5 space-y-0.5 border-l border-sidebar-border/80 pl-3">
          {item.children.map((child) =>
            child.path ? (
              <NavLink
                key={child.key}
                to={child.path}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    "relative block rounded-md px-2.5 py-1.5 text-[13px] transition-colors",
                    isActive
                      ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
                      : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
                  )
                }
              >
                {child.label}
              </NavLink>
            ) : null,
          )}
        </div>
      ) : null}
    </div>
  );
}

function SidebarContent({
  collapsed,
  onToggleCollapse,
  onNavigate,
}: {
  collapsed: boolean;
  onToggleCollapse?: () => void;
  onNavigate?: () => void;
}) {
  const { can, user } = useAuth();
  const [search, setSearch] = useState("");
  const isSuperAdmin = Boolean(user?.isSuperAdmin || user?.roles.includes("SUPER_ADMIN"));

  const visibleNav = useMemo(
    () => filterNavByPermission(NAV_ITEMS, can, isSuperAdmin),
    [can, isSuperAdmin],
  );
  const filteredNav = useMemo(() => filterNavByQuery(visibleNav, search), [search, visibleNav]);
  const sections = useMemo(() => groupBySection(filteredNav), [filteredNav]);
  const isSearching = search.trim().length > 0;

  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      {/* Brand Header */}
      <div
        className={cn(
          "flex h-14 shrink-0 items-center border-b border-sidebar-border px-3.5",
          collapsed ? "justify-center" : "justify-between gap-2",
        )}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground shadow-xs">
            <Layers className="h-4 w-4" />
          </div>
          {collapsed ? null : (
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-sm font-semibold tracking-tight">{APP_NAME}</span>
              <span className="truncate text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                {isSuperAdmin ? "Platform Admin" : "Procurement"}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Quick Search */}
      {!collapsed ? (
        <div className="px-3 pt-3 pb-1">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search menu..."
              className="h-8 bg-muted/40 pr-7 pl-8 text-xs shadow-none focus-visible:bg-background"
            />
            {search ? (
              <button
                type="button"
                aria-label="Clear menu search"
                onClick={() => setSearch("")}
                className="absolute top-1/2 right-2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* Navigation Sections */}
      <nav className="flex-1 space-y-4 overflow-y-auto px-2.5 py-3">
        {sections.length === 0 ? (
          <p className="px-2 py-4 text-center text-xs text-muted-foreground">No matching pages</p>
        ) : (
          sections.map((group) => (
            <div key={group.section} className="space-y-1">
              {!collapsed ? (
                <div className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                  {group.section}
                </div>
              ) : (
                <div className="mx-auto my-1 h-px w-6 bg-sidebar-border" />
              )}

              {group.items.map((item) =>
                item.children ? (
                  <SidebarGroup
                    key={item.key}
                    item={item}
                    collapsed={collapsed}
                    forceExpanded={isSearching}
                    onNavigate={onNavigate}
                  />
                ) : (
                  <SidebarLeafLink
                    key={item.key}
                    item={item}
                    collapsed={collapsed}
                    onNavigate={onNavigate}
                  />
                ),
              )}
            </div>
          ))
        )}
      </nav>

      {/* Footer */}
      <div className="border-t border-sidebar-border p-2.5">
        <div
          className={cn(
            "flex items-center gap-2",
            collapsed ? "justify-center" : "justify-between",
          )}
        >
          {!collapsed && isSuperAdmin ? (
            <div className="flex min-w-0 flex-1 items-center gap-2 rounded-lg bg-sidebar-accent/70 px-2.5 py-1.5 text-xs text-sidebar-accent-foreground">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-sidebar-primary" />
              <span className="truncate font-medium">Super Admin</span>
            </div>
          ) : null}

          {onToggleCollapse ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={onToggleCollapse}
                  aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                  className="shrink-0 text-muted-foreground hover:text-foreground"
                >
                  {collapsed ? (
                    <PanelLeftOpen className="h-4 w-4" />
                  ) : (
                    <PanelLeftClose className="h-4 w-4" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">
                {collapsed ? "Expand sidebar" : "Collapse sidebar"}
              </TooltipContent>
            </Tooltip>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const sidebarCollapsed = useAppStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useAppStore((s) => s.toggleSidebar);

  return (
    <>
      <aside
        className={cn(
          "hidden shrink-0 border-r border-sidebar-border bg-sidebar transition-[width] duration-200 md:block",
          sidebarCollapsed ? "w-16" : "w-60",
        )}
      >
        <SidebarContent collapsed={sidebarCollapsed} onToggleCollapse={toggleSidebar} />
      </aside>

      <Sheet open={mobileOpen} onOpenChange={(open) => !open && onCloseMobile()}>
        <SheetContent side="left" showCloseButton={false} className="w-64 p-0">
          <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
          <SidebarContent collapsed={false} onNavigate={onCloseMobile} />
        </SheetContent>
      </Sheet>
    </>
  );
}
