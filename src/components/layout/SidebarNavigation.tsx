import { useMemo, useState } from "react";
import { NavLink, useLocation } from "react-router";
import { ChevronDown, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { toNavItems, type NavItem } from "@/config/navigation";
import { useAuth } from "@/hooks";
import { cn } from "@/lib/utils";
import { SidebarBrand } from "./SidebarBrand";
import { SidebarFooter } from "./SidebarFooter";
import { SidebarSearch } from "./SidebarSearch";

function filterNavByQuery(items: NavItem[], query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return items;
  return items.reduce<NavItem[]>((result, item) => {
    if (item.children) {
      const children = item.children.filter((child) => child.label.toLowerCase().includes(q));
      if (item.label.toLowerCase().includes(q) || children.length)
        result.push({ ...item, children: children.length ? children : item.children });
    } else if (item.label.toLowerCase().includes(q)) result.push(item);
    return result;
  }, []);
}

function groupBySection(items: NavItem[]) {
  const groups = new Map<string, NavItem[]>();
  for (const item of items)
    groups.set(item.section ?? "Workspace", [
      ...(groups.get(item.section ?? "Workspace") ?? []),
      item,
    ]);
  return Array.from(groups, ([section, sectionItems]) => ({ section, items: sectionItems }));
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
  const Icon = item.iconComponent;
  const link = (
    <NavLink
      to={item.path}
      end={item.path === "/"}
      aria-label={collapsed ? item.label : undefined}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          "group relative flex h-10 w-full items-center rounded-lg text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sidebar-ring",
          collapsed ? "justify-center px-1.5" : "gap-2.5 px-2.5",
          isActive
            ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
            : "font-normal text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
        )
      }
    >
      {({ isActive }) => (
        <>
          {isActive && !collapsed ? (
            <span className="absolute top-1.5 bottom-1.5 left-0 w-[3px] rounded-r-full bg-sidebar-primary" />
          ) : null}
          {Icon ? (
            <Icon
              className={cn(
                "h-4 w-4 shrink-0",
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
      <TooltipContent side="right">{item.label}</TooltipContent>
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
  const hasActiveChild = item.children?.some((child) => child.path === location.pathname) ?? false;
  const [open, setOpen] = useState<boolean | null>(null);
  const isOpen = forceExpanded || (open ?? hasActiveChild);
  const Icon = item.iconComponent;
  if (collapsed)
    return (
      <DropdownMenu>
        <Tooltip>
          <TooltipTrigger asChild>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label={item.label}
                className={cn(
                  "flex h-10 w-full items-center justify-center rounded-lg text-[13px] focus-visible:outline-2 focus-visible:outline-sidebar-ring",
                  hasActiveChild
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground/75 hover:bg-sidebar-accent/60",
                )}
              >
                {Icon ? <Icon className="h-4 w-4" /> : null}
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
                <NavLink to={child.path} onClick={onNavigate}>
                  {child.label}
                </NavLink>
              </DropdownMenuItem>
            ) : null,
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  return (
    <div>
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setOpen(!isOpen)}
        className={cn(
          "flex h-10 w-full items-center justify-between rounded-lg px-2.5 text-[13px] font-medium focus-visible:outline-2 focus-visible:outline-sidebar-ring",
          hasActiveChild
            ? "text-sidebar-accent-foreground"
            : "text-sidebar-foreground/75 hover:bg-sidebar-accent/60",
        )}
      >
        <span className="flex items-center gap-2.5">
          {Icon ? <Icon className="h-4 w-4 shrink-0 text-muted-foreground" /> : null}
          <span>{item.label}</span>
        </span>
        {isOpen ? (
          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
        ) : (
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
        )}
      </button>
      {isOpen ? (
        <div className="mt-0.5 mb-1 ml-3.5 space-y-0.5 border-l border-sidebar-border/80 pl-2.5">
          {item.children?.map((child) =>
            child.path ? (
              <NavLink
                key={child.key}
                to={child.path}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    "relative block rounded-md px-2 py-1 text-xs focus-visible:outline-2 focus-visible:outline-sidebar-ring",
                    isActive
                      ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
                      : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60",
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

export function SidebarNavigation({
  collapsed,
  onToggleCollapse,
  onNavigate,
}: {
  collapsed: boolean;
  onToggleCollapse?: () => void;
  onNavigate?: () => void;
}) {
  const { navigation, user } = useAuth();
  const [search, setSearch] = useState("");
  const isSuperAdmin = Boolean(user?.isSuperAdmin);
  const visibleNav = useMemo(() => toNavItems(navigation), [navigation]);
  const sections = useMemo(
    () => groupBySection(filterNavByQuery(visibleNav, search)),
    [search, visibleNav],
  );
  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <SidebarBrand collapsed={collapsed} isSuperAdmin={isSuperAdmin} />
      {!collapsed ? <SidebarSearch value={search} onChange={setSearch} /> : null}
      <nav
        aria-label="Main navigation"
        className="min-h-0 flex-1 space-y-4 overflow-y-auto px-2.5 py-3"
      >
        {sections.length ? (
          sections.map((group) => (
            <div key={group.section} className="space-y-0.5">
              {!collapsed ? (
                <div className="px-2.5 pb-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/80">
                  {group.section}
                </div>
              ) : (
                <div className="mx-auto my-1 h-px w-5 bg-sidebar-border" />
              )}
              {group.items.map((item) =>
                item.children ? (
                  <SidebarGroup
                    key={item.key}
                    item={item}
                    collapsed={collapsed}
                    forceExpanded={Boolean(search.trim())}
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
        ) : (
          <p className="px-2 py-4 text-center text-xs text-muted-foreground">
            {search.trim() ? "No matching pages" : "No accessible pages"}
          </p>
        )}
      </nav>
      <SidebarFooter
        collapsed={collapsed}
        isSuperAdmin={isSuperAdmin}
        onToggle={onToggleCollapse}
      />
    </div>
  );
}
