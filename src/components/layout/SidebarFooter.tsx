import { PanelLeftClose, PanelLeftOpen, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export function SidebarFooter({
  collapsed,
  isSuperAdmin,
  onToggle,
}: {
  collapsed: boolean;
  isSuperAdmin: boolean;
  onToggle?: () => void;
}) {
  return (
    <div className="border-t border-sidebar-border p-2.5">
      <div
        className={cn("flex items-center gap-2", collapsed ? "justify-center" : "justify-between")}
      >
        {!collapsed && isSuperAdmin ? (
          <div className="flex min-w-0 flex-1 items-center gap-2 rounded-lg bg-sidebar-accent/70 px-2.5 py-1.5 text-xs">
            <ShieldCheck className="h-3.5 w-3.5 text-sidebar-primary" />
            <span className="truncate font-medium">Super Admin</span>
          </div>
        ) : null}
        {onToggle ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={onToggle}
                aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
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
  );
}
