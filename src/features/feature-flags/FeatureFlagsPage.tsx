import { useMemo, useState } from "react";
import { Plus, RefreshCw, Search, ToggleRight } from "lucide-react";
import { StatusBadge } from "@/components/common";
import { BaseForm } from "@/components/form";
import { AppPageContainer } from "@/components/pro";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useCompaniesQuery } from "@/features/companies";
import { useNotify } from "@/hooks";
import { cn } from "@/lib/utils";
import { getApiErrorMessage } from "@/services/api";
import { featureFields } from "./feature-config";
import { CompanySelectorPanel, FeatureFlagCard } from "./feature-flag-components";
import {
  useCompanyOverridesQuery,
  useCreateFeatureMutation,
  useFeaturesQuery,
  useUpsertOverrideMutation,
} from "./feature-flags.api";
import { featureSchema, type FeatureFormValues } from "./feature.schema";
import type { CompanyFeatureOverride, PlatformFeature } from "./feature.types";

type CategoryFilter = "all" | PlatformFeature["category"];

const CATEGORY_TABS: { key: CategoryFilter; label: string }[] = [
  { key: "all", label: "All Modules" },
  { key: "purchase", label: "Purchase" },
  { key: "finance", label: "Finance" },
  { key: "admin", label: "Admin" },
];

function groupFeaturesByCategory(features: PlatformFeature[]) {
  const groups = new Map<PlatformFeature["category"], PlatformFeature[]>();
  for (const feature of features) {
    const list = groups.get(feature.category);
    if (list) {
      list.push(feature);
    } else {
      groups.set(feature.category, [feature]);
    }
  }
  return Array.from(groups.entries());
}

export default function FeatureFlagsPage() {
  const notify = useNotify();
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>("");
  const [companySearch, setCompanySearch] = useState("");
  const [featureSearch, setFeatureSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");
  const [createOpen, setCreateOpen] = useState(false);

  const companiesQuery = useCompaniesQuery();
  const featuresQuery = useFeaturesQuery();

  const companies = useMemo(() => companiesQuery.data ?? [], [companiesQuery.data]);
  const activeCompanyId = selectedCompanyId || companies[0]?.id || "";
  const selectedCompany = useMemo(
    () => companies.find((c) => c.id === activeCompanyId) ?? null,
    [activeCompanyId, companies],
  );

  const overridesQuery = useCompanyOverridesQuery(activeCompanyId || null);
  const createMutation = useCreateFeatureMutation();
  const upsertMutation = useUpsertOverrideMutation();

  const overrideMap = useMemo(() => {
    const map = new Map<string, CompanyFeatureOverride>();
    for (const o of overridesQuery.data ?? []) {
      map.set(o.featureKey, o);
    }
    return map;
  }, [overridesQuery.data]);

  const allFeatures = useMemo(() => featuresQuery.data ?? [], [featuresQuery.data]);

  const filteredFeatures = useMemo(() => {
    const q = featureSearch.trim().toLowerCase();
    return allFeatures.filter((f) => {
      if (categoryFilter !== "all" && f.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        f.name.toLowerCase().includes(q) ||
        f.key.toLowerCase().includes(q) ||
        (f.description ?? "").toLowerCase().includes(q)
      );
    });
  }, [allFeatures, categoryFilter, featureSearch]);

  const groupedFeatures = useMemo(
    () => groupFeaturesByCategory(filteredFeatures),
    [filteredFeatures],
  );

  const enabledCount = useMemo(
    () =>
      allFeatures.filter((f) => (overrideMap.get(f.key)?.isEnabled ?? f.defaultValue) === true)
        .length,
    [allFeatures, overrideMap],
  );

  const handleToggle = async (feature: PlatformFeature, checked: boolean) => {
    if (!activeCompanyId) return;
    try {
      await upsertMutation.mutateAsync({
        companyId: activeCompanyId,
        featureKey: feature.key,
        isEnabled: checked,
      });
      notify.success(`${feature.name} ${checked ? "enabled" : "disabled"}`);
    } catch (err) {
      notify.error(getApiErrorMessage(err));
    }
  };

  return (
    <AppPageContainer
      title="Feature Flags"
      extra={
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              void featuresQuery.refetch();
              if (activeCompanyId) void overridesQuery.refetch();
            }}
          >
            <RefreshCw
              className={cn(
                "h-3.5 w-3.5",
                (featuresQuery.isFetching || overridesQuery.isFetching) && "animate-spin",
              )}
            />
            Refresh
          </Button>
          <Button type="button" size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" />
            New Feature Flag
          </Button>
        </div>
      }
    >
      {featuresQuery.error ? (
        <Alert variant="destructive">
          <AlertTitle>Failed to load feature flags</AlertTitle>
          <AlertDescription>{getApiErrorMessage(featuresQuery.error)}</AlertDescription>
        </Alert>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[290px_1fr]">
          <CompanySelectorPanel
            companies={companies}
            isLoading={companiesQuery.isLoading}
            selectedId={activeCompanyId}
            search={companySearch}
            onSearchChange={setCompanySearch}
            onSelect={setSelectedCompanyId}
          />

          <div className="space-y-4">
            {/* Selected Company Summary & Controls */}
            <Card className="gap-0 py-0">
              <CardContent className="space-y-4 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-semibold text-foreground">
                        {selectedCompany ? selectedCompany.name : "Select a Company"}
                      </h2>
                      {selectedCompany ? (
                        <StatusBadge status={selectedCompany.isActive ? "active" : "suspended"} />
                      ) : null}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {selectedCompany
                        ? `${enabledCount} of ${allFeatures.length} features enabled • ${overrideMap.size} custom overrides`
                        : "Choose a company on the left to enable or disable its modules."}
                    </p>
                  </div>

                  <div className="relative w-full sm:w-64">
                    <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      value={featureSearch}
                      onChange={(e) => setFeatureSearch(e.target.value)}
                      placeholder="Search feature flags..."
                      className="h-8 bg-muted/40 pl-8 text-xs shadow-none focus-visible:bg-background"
                    />
                  </div>
                </div>

                {/* Category Filter Pills */}
                <div className="flex flex-wrap items-center gap-1.5 border-t border-border/60 pt-3">
                  {CATEGORY_TABS.map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setCategoryFilter(tab.key)}
                      className={cn(
                        "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                        categoryFilter === tab.key
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground",
                      )}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Feature Flag Cards */}
            {featuresQuery.isLoading || overridesQuery.isLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-20 w-full rounded-xl" />
                <Skeleton className="h-20 w-full rounded-xl" />
                <Skeleton className="h-20 w-full rounded-xl" />
              </div>
            ) : !selectedCompany ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                  <ToggleRight className="mb-2 h-8 w-8 text-muted-foreground/60" />
                  <p className="text-sm font-medium text-foreground">No company selected</p>
                  <p className="text-xs text-muted-foreground">
                    Select a company from the list to manage its feature flags.
                  </p>
                </CardContent>
              </Card>
            ) : groupedFeatures.length === 0 ? (
              <Card>
                <CardContent className="py-10 text-center text-xs text-muted-foreground">
                  No feature flags match your filter.
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-5">
                {groupedFeatures.map(([category, items]) => (
                  <div key={category} className="space-y-2.5">
                    <div className="flex items-center gap-2 px-1">
                      <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        {category}
                      </span>
                      <Badge variant="secondary" className="h-4 px-1.5 text-[10px]">
                        {items.length}
                      </Badge>
                    </div>

                    <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
                      {items.map((feature) => (
                        <FeatureFlagCard
                          key={feature.key}
                          feature={feature}
                          override={overrideMap.get(feature.key)}
                          disabled={upsertMutation.isPending}
                          onToggle={(checked) => void handleToggle(feature, checked)}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <BaseForm<FeatureFormValues>
        mode="modal"
        modalSize="md"
        title="New Feature Flag"
        open={createOpen}
        onOpenChange={setCreateOpen}
        fields={featureFields}
        schema={featureSchema}
        successMessage="Feature flag created"
        onSubmit={(values) => createMutation.mutateAsync(values)}
      />
    </AppPageContainer>
  );
}
