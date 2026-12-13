import { useMemo, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Tabs, TabsList } from "@/components/ui/tabs";
import { usePermission } from "@/hooks/use-permission";
import { cn } from "@/lib/utils";
import type { Permission } from "@/types";
import { AppTabPanel } from "./AppTabPanel";
import { AppTabTrigger } from "./AppTabTrigger";
import { useUrlTab } from "./use-url-tab";

export interface AppTabItem {
  key: string;
  label: ReactNode;
  icon?: LucideIcon;
  badge?: string | number;
  disabled?: boolean;
  hidden?: boolean;
  permission?: Permission;
  content: ReactNode;
}
export interface AppTabsProps {
  items: AppTabItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (key: string) => void;
  urlParam?: string;
  variant?: "default" | "line";
  keepMounted?: boolean;
  extraLeft?: ReactNode;
  extraRight?: ReactNode;
  className?: string;
  listClassName?: string;
  contentClassName?: string;
}

export function AppTabs({
  items,
  value,
  defaultValue,
  onValueChange,
  urlParam,
  variant = "default",
  keepMounted = false,
  extraLeft,
  extraRight,
  className,
  listClassName,
  contentClassName,
}: AppTabsProps) {
  const { can } = usePermission();
  const visibleItems = useMemo(
    () => items.filter((item) => !item.hidden && (!item.permission || can(item.permission))),
    [can, items],
  );
  const { resolvedValue, handleValueChange } = useUrlTab({
    keys: visibleItems.map((item) => item.key),
    value,
    defaultValue,
    urlParam,
    onValueChange,
  });
  if (!visibleItems.length) return null;
  return (
    <Tabs
      value={resolvedValue}
      onValueChange={handleValueChange}
      className={cn("space-y-4", className)}
    >
      <div
        className={cn(
          "flex flex-wrap items-center justify-between gap-3",
          variant === "line" && "border-b border-border/70 pb-1",
        )}
      >
        <div className="flex flex-wrap items-center gap-3">
          {extraLeft}
          <TabsList variant={variant} className={listClassName}>
            {visibleItems.map((item) => (
              <AppTabTrigger
                key={item.key}
                value={item.key}
                label={item.label}
                icon={item.icon}
                badge={item.badge}
                disabled={item.disabled}
              />
            ))}
          </TabsList>
        </div>
        {extraRight ? <div className="flex items-center gap-2">{extraRight}</div> : null}
      </div>
      {visibleItems.map((item) => (
        <AppTabPanel
          key={item.key}
          value={item.key}
          content={item.content}
          keepMounted={keepMounted}
          className={contentClassName}
        />
      ))}
    </Tabs>
  );
}
