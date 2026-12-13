import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { SidebarNavigation } from "./SidebarNavigation";

export interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const expanded = hovered || focused;
  return (
    <>
      <aside className="relative hidden w-16 min-h-0 shrink-0 md:block">
        <div
          className={cn(
            "absolute inset-y-0 left-0 z-30 overflow-hidden border-r border-sidebar-border bg-sidebar transition-[width,box-shadow] duration-200 motion-reduce:transition-none",
            expanded ? "w-64 shadow-xl" : "w-16",
          )}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onFocus={(event) => {
            if (event.target.matches(":focus-visible")) setFocused(true);
          }}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
          }}
        >
          <SidebarNavigation collapsed={!expanded} />
        </div>
      </aside>
      <Sheet open={mobileOpen} onOpenChange={(open) => !open && onCloseMobile()}>
        <SheetContent side="left" showCloseButton className="w-[min(20rem,calc(100vw-3rem))] p-0">
          <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
          <SidebarNavigation collapsed={false} onNavigate={onCloseMobile} />
        </SheetContent>
      </Sheet>
    </>
  );
}
