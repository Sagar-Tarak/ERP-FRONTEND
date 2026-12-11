import { useEffect, useMemo } from "react";
import { useNavigate } from "react-router";
import { ArrowRight, LogOut, Moon, PanelLeft, Sun } from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { filterNavByPermission, NAV_ITEMS, type NavItem } from "@/config/navigation";
import { useAuth } from "@/hooks";
import { useAppStore } from "@/stores";

function flattenNavItems(items: NavItem[]): NavItem[] {
  const flat: NavItem[] = [];
  for (const item of items) {
    if (item.path) flat.push(item);
    if (item.children) {
      flat.push(...flattenNavItems(item.children));
    }
  }
  return flat;
}

export interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const navigate = useNavigate();
  const { can, logout, user } = useAuth();
  const { theme, toggleTheme, toggleSidebar, resetAppStore } = useAppStore();
  const isSuperAdmin = Boolean(user?.isSuperAdmin || user?.roles.includes("SUPER_ADMIN"));

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onOpenChange, open]);

  const navPages = useMemo(
    () => flattenNavItems(filterNavByPermission(NAV_ITEMS, can, isSuperAdmin)),
    [can, isSuperAdmin],
  );

  const runAndClose = (fn: () => void) => {
    onOpenChange(false);
    fn();
  };

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput placeholder="Type a page or action..." />
      <CommandList>
        <CommandEmpty>No matching pages or actions.</CommandEmpty>

        <CommandGroup heading="Pages">
          {navPages.map((item) => {
            const Icon = item.icon ?? ArrowRight;
            return (
              <CommandItem
                key={item.key}
                value={`${item.label} ${item.section ?? ""}`}
                onSelect={() => runAndClose(() => item.path && navigate(item.path))}
              >
                <Icon className="h-4 w-4 text-muted-foreground" />
                <span>{item.label}</span>
                {item.section ? (
                  <span className="ml-auto text-[11px] text-muted-foreground">{item.section}</span>
                ) : null}
              </CommandItem>
            );
          })}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Preferences & Session">
          <CommandItem onSelect={() => runAndClose(toggleTheme)}>
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            <span>Switch to {theme === "dark" ? "Light" : "Dark"} Mode</span>
          </CommandItem>
          <CommandItem onSelect={() => runAndClose(toggleSidebar)}>
            <PanelLeft className="h-4 w-4" />
            <span>Toggle Sidebar</span>
          </CommandItem>
          <CommandItem
            onSelect={() =>
              runAndClose(() => {
                resetAppStore();
                logout();
              })
            }
          >
            <LogOut className="h-4 w-4 text-destructive" />
            <span>Sign Out</span>
            <CommandShortcut>Exit</CommandShortcut>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
