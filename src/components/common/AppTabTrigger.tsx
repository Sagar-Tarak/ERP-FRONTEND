import type { LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { TabsTrigger } from "@/components/ui/tabs";

export function AppTabTrigger({
  value,
  label,
  icon: Icon,
  badge,
  disabled,
}: {
  value: string;
  label: React.ReactNode;
  icon?: LucideIcon;
  badge?: string | number;
  disabled?: boolean;
}) {
  return (
    <TabsTrigger value={value} disabled={disabled} className="gap-1.5">
      {Icon ? <Icon className="h-3.5 w-3.5" /> : null}
      <span>{label}</span>
      {badge !== undefined ? (
        <Badge
          variant="secondary"
          className="ml-0.5 h-4 min-w-4 px-1 text-[10px] leading-none tabular-nums"
        >
          {badge}
        </Badge>
      ) : null}
    </TabsTrigger>
  );
}
