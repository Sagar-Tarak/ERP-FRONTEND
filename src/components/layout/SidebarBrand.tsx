import { Boxes } from "lucide-react";
import { APP_NAME } from "@/constants";
import { cn } from "@/lib/utils";

export function SidebarBrand({
  collapsed,
  isSuperAdmin,
}: {
  collapsed: boolean;
  isSuperAdmin: boolean;
}) {
  return (
    <div
      className={cn(
        "flex h-13 shrink-0 items-center border-b border-sidebar-border/80 px-3",
        collapsed ? "justify-center" : "justify-between gap-2",
      )}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
          <Boxes className="h-4 w-4" aria-hidden="true" />
        </div>
        {collapsed ? null : (
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-[13px] font-semibold leading-tight tracking-tight">
              {APP_NAME}
            </span>
            <span className="truncate text-[11px] leading-tight text-muted-foreground">
              {isSuperAdmin ? "Platform" : "Procurement"}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
