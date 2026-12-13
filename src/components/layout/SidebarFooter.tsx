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
    <div className="border-t border-sidebar-border/80 bg-muted/20 p-2">
      <div
        className={cn(
          "flex items-center gap-1.5",
          collapsed ? "justify-center" : "justify-between",
        )}
      >
        {!collapsed && isSuperAdmin ? (
          <div className="flex min-w-0 flex-1 items-center gap-1.5 rounded-md bg-sidebar-accent/70 px-2 py-1 text-[11px]">
            <ShieldCheck className="h-3 w-3 shrink-0 text-sidebar-primary" />
            <span className="truncate font-medium">Platform admin</span>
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
