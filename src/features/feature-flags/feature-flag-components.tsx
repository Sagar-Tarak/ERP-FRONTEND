import { Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import type { CompanyFeatureOverride, PlatformFeature } from "./feature.types";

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
