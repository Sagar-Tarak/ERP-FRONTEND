import { Menu, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/stores";
import { HeaderActions } from "./HeaderActions";
import { HeaderBreadcrumbs } from "./HeaderBreadcrumbs";

export interface HeaderProps {
  onOpenMobileMenu: () => void;
  onOpenCommandPalette?: () => void;
}

export function Header({ onOpenMobileMenu, onOpenCommandPalette }: HeaderProps) {
  const { sidebarCollapsed, toggleSidebar } = useAppStore();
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
        <HeaderBreadcrumbs />
      </div>
      <HeaderActions onOpenCommandPalette={onOpenCommandPalette} />
    </header>
  );
}
