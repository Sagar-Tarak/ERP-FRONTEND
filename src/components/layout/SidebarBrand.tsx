import { Layers } from "lucide-react";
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
        "flex h-14 shrink-0 items-center border-b border-sidebar-border px-3.5",
        collapsed ? "justify-center" : "justify-between gap-2",
      )}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
          <Layers className="h-4 w-4" />
        </div>
        {collapsed ? null : (
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-sm font-semibold">{APP_NAME}</span>
            <span className="truncate text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
              {isSuperAdmin ? "Platform Admin" : "Procurement"}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
