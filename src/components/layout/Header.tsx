import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HeaderActions } from "./HeaderActions";
import { HeaderBreadcrumbs } from "./HeaderBreadcrumbs";

export interface HeaderProps {
  onOpenMobileMenu: () => void;
  onOpenCommandPalette?: () => void;
}

export function Header({ onOpenMobileMenu, onOpenCommandPalette }: HeaderProps) {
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
        <HeaderBreadcrumbs />
      </div>
      <HeaderActions onOpenCommandPalette={onOpenCommandPalette} />
    </header>
  );
}
