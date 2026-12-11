import { useMemo, useState, type ReactNode } from "react";
import { useSearchParams } from "react-router";
import type { LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { usePermission } from "@/hooks/use-permission";
import { cn } from "@/lib/utils";
import type { Permission } from "@/types";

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
  /** Sync active tab with a URL search param (e.g. "tab"). */
  urlParam?: string;
  variant?: "default" | "line";
  /** Keep inactive tab panels mounted in the DOM (useful for multi-tab forms). */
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
  const [searchParams, setSearchParams] = useSearchParams();

  const visibleItems = useMemo(
    () => items.filter((item) => !item.hidden && (!item.permission || can(item.permission))),
    [can, items],
  );

  const firstKey = visibleItems[0]?.key ?? "";
  const urlValue = urlParam ? searchParams.get(urlParam) : null;
  const isValidUrlValue = urlValue && visibleItems.some((item) => item.key === urlValue);

  const [internalValue, setInternalValue] = useState(
    defaultValue ?? (isValidUrlValue ? urlValue : firstKey),
  );

  const activeValue = value ?? (isValidUrlValue ? urlValue : internalValue) ?? firstKey;
  const resolvedValue = visibleItems.some((item) => item.key === activeValue)
    ? activeValue
    : firstKey;

  const handleValueChange = (nextKey: string) => {
    setInternalValue(nextKey);
    if (urlParam) {
      const next = new URLSearchParams(searchParams);
      next.set(urlParam, nextKey);
      setSearchParams(next, { replace: true });
    }
    onValueChange?.(nextKey);
  };

  if (visibleItems.length === 0) return null;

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
            {visibleItems.map((item) => {
              const Icon = item.icon;
              return (
                <TabsTrigger
                  key={item.key}
                  value={item.key}
                  disabled={item.disabled}
                  className="gap-1.5"
                >
                  {Icon ? <Icon className="h-3.5 w-3.5" /> : null}
                  <span>{item.label}</span>
                  {item.badge !== undefined ? (
                    <Badge
                      variant="secondary"
                      className="ml-0.5 h-4 min-w-4 px-1 text-[10px] leading-none tabular-nums"
                    >
                      {item.badge}
                    </Badge>
                  ) : null}
                </TabsTrigger>
              );
            })}
          </TabsList>
        </div>

        {extraRight ? <div className="flex items-center gap-2">{extraRight}</div> : null}
      </div>

      {visibleItems.map((item) => (
        <TabsContent
          key={item.key}
          value={item.key}
          forceMount={keepMounted ? true : undefined}
          className={cn(keepMounted && "data-[state=inactive]:hidden", contentClassName)}
        >
          {item.content}
        </TabsContent>
      ))}
    </Tabs>
  );
}
