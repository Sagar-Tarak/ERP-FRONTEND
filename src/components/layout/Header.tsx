import { Fragment, useMemo } from "react";
import { Link, useLocation } from "react-router";
import {
  Building2,
  Check,
  ChevronDown,
  ChevronRight,
  Home,
  LogOut,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Shield,
  Sun,
} from "lucide-react";
import { queryClient } from "@/config/query-client";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
import { NAV_ITEMS, type NavItem } from "@/config/navigation";
import { ROUTES } from "@/constants";
import { useAuth } from "@/hooks/use-auth";
import { useAppStore } from "@/stores";

function findBreadcrumbs(items: NavItem[], pathname: string): string[] {
  for (const item of items) {
    if (item.path === pathname) return [item.label];
    if (item.children) {
      const childTrail = findBreadcrumbs(item.children, pathname);
      if (childTrail.length > 0) return [item.label, ...childTrail];
    }
  }
  return [];
}

function getInitials(name?: string): string {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export interface HeaderProps {
  onOpenMobileMenu: () => void;
  onOpenCommandPalette?: () => void;
}

export function Header({ onOpenMobileMenu, onOpenCommandPalette }: HeaderProps) {
  const { user, logout } = useAuth();
  const {
    theme,
    toggleTheme,
    sidebarCollapsed,
    toggleSidebar,
    activeCompanyId,
    setActiveCompanyId,
    activeFinancialYear,
    resetAppStore,
  } = useAppStore();
  const location = useLocation();
  const companies = user?.companies ?? [];
  const activeCompany = companies.find((c) => c.id === activeCompanyId) ?? companies[0] ?? null;

  const breadcrumbs = useMemo(
    () => findBreadcrumbs(NAV_ITEMS, location.pathname),
    [location.pathname],
  );

  const primaryRole = user?.roles[0];

  const handleSignOut = () => {
    resetAppStore();
    logout();
  };

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-card/95 px-4 backdrop-blur-md">
      <div className="flex min-w-0 items-center gap-2">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="text-muted-foreground hover:text-foreground md:hidden"
          aria-label="Open menu"
          onClick={onOpenMobileMenu}
        >
          <Menu className="h-4 w-4" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="hidden text-muted-foreground hover:text-foreground md:inline-flex"
          aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          onClick={toggleSidebar}
        >
          {sidebarCollapsed ? (
            <PanelLeftOpen className="h-4 w-4" />
          ) : (
            <PanelLeftClose className="h-4 w-4" />
          )}
        </Button>

        <div className="mx-1 hidden h-4 w-px bg-border md:block" />

        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm">
          <Link
            to={ROUTES.HOME}
            aria-label="Home"
            className="flex items-center text-muted-foreground transition-colors hover:text-foreground"
          >
            <Home className="h-3.5 w-3.5" />
          </Link>

          {breadcrumbs.map((crumb, index) => {
            const isLast = index === breadcrumbs.length - 1;
            return (
              <Fragment key={crumb}>
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground/60" />
                <span
                  className={`truncate ${
                    isLast
                      ? "font-medium text-foreground"
                      : "hidden text-muted-foreground sm:inline"
                  }`}
                >
                  {crumb}
                </span>
              </Fragment>
            );
          })}
        </nav>
      </div>

      <div className="flex items-center gap-2">
        {onOpenCommandPalette ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onOpenCommandPalette}
            className="hidden h-8 gap-2 border-border/70 bg-muted/30 px-2.5 text-xs text-muted-foreground hover:text-foreground sm:inline-flex"
          >
            <Search className="h-3.5 w-3.5" />
            <span>Quick jump…</span>
            <kbd className="rounded border border-border bg-background px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
              Ctrl K
            </kbd>
          </Button>
        ) : null}

        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          className="text-muted-foreground hover:text-foreground"
        >
          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>

        {activeCompany ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="hidden h-8 gap-1.5 border-border/70 bg-background px-2.5 text-xs font-medium sm:inline-flex"
              >
                <Building2 className="h-3.5 w-3.5 text-primary" />
                <span className="max-w-[160px] truncate">{activeCompany.name}</span>
                {companies.length > 1 ? (
                  <ChevronDown className="h-3 w-3 text-muted-foreground" />
                ) : null}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
              <DropdownMenuLabel className="text-[11px] font-medium text-muted-foreground">
                Active Company
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {companies.map((company) => (
                <DropdownMenuItem
                  key={company.id}
                  onClick={() => {
                    if (company.id !== activeCompany.id) {
                      setActiveCompanyId(company.id);
                      void queryClient.invalidateQueries();
                    }
                  }}
                  className="flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-medium">{company.name}</div>
                    <div className="text-[10px] capitalize text-muted-foreground">
                      {company.role.replace(/_/g, " ")}
                    </div>
                  </div>
                  {company.id === activeCompany.id ? (
                    <Check className="h-3.5 w-3.5 shrink-0 text-primary" />
                  ) : null}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}

        {activeFinancialYear ? (
          <Badge variant="secondary" className="hidden font-medium sm:inline-flex">
            FY {activeFinancialYear}
          </Badge>
        ) : null}

        {primaryRole === "SUPER_ADMIN" ? (
          <Badge
            variant="secondary"
            className="hidden gap-1 bg-primary/10 text-primary hover:bg-primary/15 sm:inline-flex"
          >
            <Shield className="h-3 w-3" />
            Super Admin
          </Badge>
        ) : null}

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-9 gap-2 rounded-full border border-border/70 bg-background pl-1.5 pr-2.5 hover:bg-accent/60"
            >
              <Avatar size="sm" className="ring-1 ring-primary/20">
                <AvatarFallback className="bg-primary/15 text-[11px] font-semibold text-primary">
                  {getInitials(user?.name)}
                </AvatarFallback>
              </Avatar>
              <span className="hidden max-w-[130px] truncate text-xs font-medium sm:inline">
                {user?.name ?? "Account"}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-medium">{user?.name}</p>
                  {primaryRole ? (
                    <Badge variant="secondary" className="bg-primary/10 text-[10px] text-primary">
                      {primaryRole}
                    </Badge>
                  ) : null}
                </div>
                <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={handleSignOut}
              className="text-destructive focus:text-destructive"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
