import { Fragment, useMemo } from "react";
import { ChevronRight, Home } from "lucide-react";
import { Link, useLocation } from "react-router";
import { toNavItems, type NavItem } from "@/config/navigation";
import { useAuth } from "@/hooks";
import { ROUTES } from "@/constants";

function findBreadcrumbs(items: NavItem[], pathname: string): string[] {
  for (const item of items) {
    if (item.path === pathname) return [item.label];
    if (item.children) {
      const childTrail = findBreadcrumbs(item.children, pathname);
      if (childTrail.length) return [item.label, ...childTrail];
    }
  }
  return [];
}

export function HeaderBreadcrumbs() {
  const { pathname } = useLocation();
  const { navigation } = useAuth();
  const breadcrumbs = useMemo(
    () => findBreadcrumbs(toNavItems(navigation), pathname),
    [navigation, pathname],
  );
  return (
    <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm">
      <Link
        to={ROUTES.HOME}
        aria-label="Home"
        className="flex items-center text-muted-foreground transition-colors hover:text-foreground"
      >
        <Home className="h-3.5 w-3.5" />
      </Link>
      {breadcrumbs.map((crumb, index) => (
        <Fragment key={crumb}>
          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground/60" />
          <span
            className={`truncate ${index === breadcrumbs.length - 1 ? "font-medium text-foreground" : "hidden text-muted-foreground sm:inline"}`}
          >
            {crumb}
          </span>
        </Fragment>
      ))}
    </nav>
  );
}
