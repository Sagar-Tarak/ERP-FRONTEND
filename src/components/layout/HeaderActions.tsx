import { Moon, Search, Shield, Sun } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useAppStore } from "@/stores";
import { UserMenu } from "./UserMenu";

export function HeaderActions({ onOpenCommandPalette }: { onOpenCommandPalette?: () => void }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme, activeFinancialYear, resetAppStore } = useAppStore();
  const signOut = () => {
    resetAppStore();
    logout();
  };
  return (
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
      {activeFinancialYear ? (
        <Badge variant="secondary" className="hidden font-medium sm:inline-flex">
          FY {activeFinancialYear}
        </Badge>
      ) : null}
      {user?.isSuperAdmin ? (
        <Badge
          variant="secondary"
          className="hidden gap-1 bg-primary/10 text-primary hover:bg-primary/15 sm:inline-flex"
        >
          <Shield className="h-3 w-3" />
          Super Admin
        </Badge>
      ) : null}
      <UserMenu user={user} onSignOut={signOut} />
    </div>
  );
}
