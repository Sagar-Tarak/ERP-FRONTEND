import { Building2, Search, Sparkles } from "lucide-react";
import { StatusBadge } from "@/components/common";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import type { Company } from "@/features/companies";
import { cn } from "@/lib/utils";
import type { CompanyFeatureOverride, PlatformFeature } from "./feature.types";

interface CompanySelectorPanelProps {
  companies: Company[];
  isLoading: boolean;
  selectedId: string;
  search: string;
  onSearchChange: (value: string) => void;
  onSelect: (companyId: string) => void;
}

export function CompanySelectorPanel({
  companies,
  isLoading,
  selectedId,
  search,
  onSearchChange,
  onSelect,
}: CompanySelectorPanelProps) {
  const q = search.trim().toLowerCase();
  const filtered = q
    ? companies.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.slug.toLowerCase().includes(q) ||
          (c.email ?? "").toLowerCase().includes(q),
      )
    : companies;

  return (
    <Card className="flex h-fit flex-col gap-0 overflow-hidden py-0 lg:sticky lg:top-4">
      <CardHeader className="border-b border-border/70 px-4 py-3.5">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-sm font-semibold">
            <Building2 className="h-4 w-4 text-primary" />
            Companies
          </CardTitle>
          <Badge variant="secondary" className="text-[11px] tabular-nums">
            {companies.length}
          </Badge>
        </div>
        <div className="relative mt-2.5">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Filter companies..."
            className="h-8 bg-muted/40 pl-8 text-xs shadow-none focus-visible:bg-background"
          />
        </div>
      </CardHeader>

      <CardContent className="max-h-[420px] space-y-1 overflow-y-auto p-2 lg:max-h-[calc(100vh-260px)]">
        {isLoading ? (
          <div className="space-y-2 p-2">
            <Skeleton className="h-12 w-full rounded-lg" />
            <Skeleton className="h-12 w-full rounded-lg" />
            <Skeleton className="h-12 w-full rounded-lg" />
          </div>
        ) : filtered.length === 0 ? (
          <p className="px-3 py-6 text-center text-xs text-muted-foreground">No companies found</p>
        ) : (
          filtered.map((company) => {
            const isSelected = company.id === selectedId;
            return (
              <button
                key={company.id}
                type="button"
                onClick={() => onSelect(company.id)}
                className={cn(
                  "flex w-full items-start justify-between gap-2 rounded-lg border px-3 py-2.5 text-left transition-all",
                  isSelected
                    ? "border-primary/40 bg-primary/8 shadow-xs"
                    : "border-transparent hover:bg-muted/60",
                )}
              >
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-semibold text-foreground">
                    {company.name}
                  </div>
                  <div className="truncate text-[11px] text-muted-foreground">
                    {company.email || company.slug}
                  </div>
                </div>
                <StatusBadge
                  status={company.isActive ? "active" : "suspended"}
                  className="shrink-0 text-[10px]"
                />
              </button>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}

interface FeatureFlagCardProps {
  feature: PlatformFeature;
  override?: CompanyFeatureOverride;
  disabled: boolean;
  onToggle: (checked: boolean) => void;
}

export function FeatureFlagCard({ feature, override, disabled, onToggle }: FeatureFlagCardProps) {
  const hasOverride = Boolean(override);
  const effectiveValue = override ? override.isEnabled : feature.defaultValue;

  return (
    <Card
      className={cn(
        "flex h-full flex-col justify-between gap-0 py-0 transition-all duration-150 hover:shadow-sm",
        effectiveValue ? "border-primary/35 bg-card" : "border-border/70 bg-card/80",
      )}
    >
      <CardHeader className="flex flex-row items-start justify-between gap-3 px-4 pt-4 pb-2">
        <div className="min-w-0 flex-1 space-y-1">
          <CardTitle className="truncate text-sm font-semibold text-foreground">
            {feature.name}
          </CardTitle>
          <Badge variant="outline" className="font-mono text-[10px] text-muted-foreground">
            {feature.key}
          </Badge>
        </div>

        <Switch
          checked={effectiveValue}
          disabled={disabled}
          onCheckedChange={onToggle}
          aria-label={`Toggle ${feature.name}`}
        />
      </CardHeader>

      <CardContent className="flex-1 px-4 py-2">
        <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
          {feature.description || "Toggle this module capability for the selected company."}
        </p>

        {override?.limitValue !== null && override?.limitValue !== undefined ? (
          <div className="mt-2">
            <Badge variant="secondary" className="text-[10px] tabular-nums">
              Limit: {override.limitValue}
            </Badge>
          </div>
        ) : null}
      </CardContent>

      <CardFooter className="flex items-center justify-between border-t border-border/50 bg-muted/20 px-4 py-2.5">
        {hasOverride ? (
          <Badge
            variant="secondary"
            className="gap-1 bg-primary/10 text-[10px] font-medium text-primary"
          >
            <Sparkles className="h-2.5 w-2.5" />
            Custom Override
          </Badge>
        ) : (
          <Badge variant="secondary" className="text-[10px] text-muted-foreground">
            Default: {feature.defaultValue ? "On" : "Off"}
          </Badge>
        )}

        <span className="flex items-center gap-1.5 text-[11px] font-medium">
          <span
            className={cn(
              "h-1.5 w-1.5 rounded-full",
              effectiveValue ? "bg-emerald-500" : "bg-muted-foreground/40",
            )}
          />
          <span
            className={
              effectiveValue ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"
            }
          >
            {effectiveValue ? "Enabled" : "Disabled"}
          </span>
        </span>
      </CardFooter>
    </Card>
  );
}
