import { CompanyAccessTab } from "@/features/access/CompanyAccessTab";
import { useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Building2,
  CreditCard,
  Pencil,
  Power,
  ShieldCheck,
  ToggleRight,
  Users,
} from "lucide-react";
import { AppTabs, StatusBadge, type AppTabItem } from "@/components/common";
import { BaseForm, type FieldConfig } from "@/components/form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useCompanyOverridesQuery,
  useFeaturesQuery,
  useUpsertOverrideMutation,
} from "@/features/feature-flags";
import {
  assignSubscriptionSchema,
  useAssignSubscriptionMutation,
  usePlansQuery,
  type AssignSubscriptionFormValues,
} from "@/features/plans";
import { useNotify } from "@/hooks";
import { getApiErrorMessage } from "@/services/api";
import {
  COMPANIES_QUERY_KEYS,
  useCompanyDetailsQuery,
  useUpdateCompanyMutation,
} from "./companies.api";
import { companyFields, mapCompanyToForm } from "./company-config";
import {
  CompanyFeaturesTab,
  CompanyOverviewTab,
  CompanyPlanTab,
  CompanySummaryCards,
} from "./company-detail-tabs";
import { CreateCompanyAdminModal } from "./company-table";
import { CompanyUsersTab } from "./company-users-tab";
import { companySchema, type CompanyFormValues } from "./company.schema";
import { useToggleCompanyStatus } from "./use-company-detail";
import type { CompanyDetails } from "./company.types";

function subscriptionFormValues(companyId: string, subscription: CompanyDetails["subscription"]) {
  return {
    companyId,
    planId: subscription?.planId ?? "",
    status: (subscription?.status as AssignSubscriptionFormValues["status"]) ?? "active",
  };
}

function CompanyDetailSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-10 w-64" />
      <div className="grid gap-4 md:grid-cols-3">
        <Skeleton className="h-24" />
        <Skeleton className="h-24" />
        <Skeleton className="h-24" />
      </div>
      <Skeleton className="h-72" />
    </div>
  );
}

function CompanyDetailHeader({
  company,
  onEdit,
  onToggleStatus,
}: {
  company: NonNullable<ReturnType<typeof useCompanyDetailsQuery>["data"]>["company"];
  onEdit: () => void;
  onToggleStatus: () => void;
}) {
  return (
    <div className="overflow-hidden rounded-lg border bg-card">
      <div className="h-1 bg-primary" />
      <div className="px-4 py-4 sm:px-5">
        <div className="mb-3 flex items-center gap-2 text-xs text-muted-foreground">
          <Link to="/companies" className="hover:text-foreground">
            Companies
          </Link>
          <span aria-hidden="true">/</span>
          <span className="truncate text-foreground">Company details</span>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <Button variant="outline" size="icon-sm" asChild>
              <Link to="/companies" aria-label="Back to companies">
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <span
              aria-hidden="true"
              className="hidden size-12 shrink-0 items-center justify-center rounded-lg border border-primary/15 bg-primary/10 text-base font-semibold uppercase text-primary sm:flex"
            >
              {company.name.slice(0, 2)}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="break-words text-xl font-semibold tracking-tight sm:text-2xl">
                  {company.name}
                </h1>
                <StatusBadge status={company.isActive ? "active" : "suspended"} />
              </div>
              <p className="mt-1 break-words text-xs text-muted-foreground">
                {company.email ?? "No email"}
                {company.city ? ` • ${company.city}` : ""}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={onEdit}>
              <Pencil className="h-3.5 w-3.5" />
              Edit Company
            </Button>
            <Button
              type="button"
              variant={company.isActive ? "outline" : "default"}
              size="sm"
              onClick={onToggleStatus}
            >
              <Power className="h-3.5 w-3.5" />
              {company.isActive ? "Suspend" : "Activate"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function CompanyFeaturePanel({
  companyId,
  companyName,
}: {
  companyId: string;
  companyName: string;
}) {
  const notify = useNotify();
  const featuresQuery = useFeaturesQuery();
  const overridesQuery = useCompanyOverridesQuery(companyId);
  const mutation = useUpsertOverrideMutation();
  const overrideMap = useMemo(
    () => new Map((overridesQuery.data ?? []).map((item) => [item.featureKey, item.isEnabled])),
    [overridesQuery.data],
  );
  if (featuresQuery.isLoading || overridesQuery.isLoading)
    return <Skeleton className="h-48 w-full" />;
  const error = featuresQuery.error ?? overridesQuery.error;
  if (error)
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load feature flags</AlertTitle>
        <AlertDescription>
          {getApiErrorMessage(error)}{" "}
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              void featuresQuery.refetch();
              void overridesQuery.refetch();
            }}
          >
            Retry
          </Button>
        </AlertDescription>
      </Alert>
    );
  return (
    <CompanyFeaturesTab
      companyName={companyName}
      features={featuresQuery.data ?? []}
      overrideMap={overrideMap}
      isPending={mutation.isPending}
      onToggleFeature={async (feature, checked) => {
        try {
          await mutation.mutateAsync({ companyId, featureKey: feature.key, isEnabled: checked });
          notify.success(`${feature.name} ${checked ? "enabled" : "disabled"}`);
        } catch (error) {
          notify.error(getApiErrorMessage(error));
        }
      }}
    />
  );
}

export default function CompanyDetailPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [editOpen, setEditOpen] = useState(false);
  const [createAdminOpen, setCreateAdminOpen] = useState(false);
  const [assignPlanOpen, setAssignPlanOpen] = useState(false);

  const detailsQuery = useCompanyDetailsQuery(id);
  const plansQuery = usePlansQuery();

  const updateCompanyMutation = useUpdateCompanyMutation();
  const assignPlanMutation = useAssignSubscriptionMutation();

  const details = detailsQuery.data;
  const company = details?.company;
  const members = details?.members ?? [];
  const subscription = details?.subscription ?? null;

  const { toggleStatus } = useToggleCompanyStatus();

  const assignPlanFields = useMemo<FieldConfig<AssignSubscriptionFormValues>[]>(
    () => [
      {
        type: "select",
        name: "planId",
        label: "Subscription Plan",
        required: true,
        colSpan: 24,
        options: (plansQuery.data ?? []).map((p) => ({
          label: `${p.name} (₹${p.monthlyPrice}/mo)`,
          value: p.id,
        })),
      },
      {
        type: "select",
        name: "status",
        label: "Status",
        required: true,
        initialValue: "active",
        colSpan: 24,
        options: [
          { label: "Active", value: "active" },
          { label: "Trial", value: "trial" },
          { label: "Past Due", value: "past_due" },
          { label: "Cancelled", value: "cancelled" },
        ],
      },
    ],
    [plansQuery.data],
  );

  if (detailsQuery.isLoading) return <CompanyDetailSkeleton />;

  if (detailsQuery.error || !company) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Failed to load company</AlertTitle>
        <AlertDescription>
          {detailsQuery.error ? getApiErrorMessage(detailsQuery.error) : "Company not found"}
          {detailsQuery.error ? (
            <Button
              variant="outline"
              size="sm"
              className="ml-3"
              onClick={() => void detailsQuery.refetch()}
            >
              Retry
            </Button>
          ) : null}
        </AlertDescription>
      </Alert>
    );
  }

  const tabItems: AppTabItem[] = [
    {
      key: "access",
      label: "Access & Audit",
      icon: ShieldCheck,
      content: <CompanyAccessTab companyId={company.id} />,
    },
    {
      key: "users",
      label: "Admins & Users",
      icon: Users,
      badge: members.length,
      content: (
        <CompanyUsersTab
          companyId={company.id}
          revision={company.authorityRevision}
          members={members}
          onCreateAdmin={() => setCreateAdminOpen(true)}
        />
      ),
    },
    {
      key: "overview",
      label: "Overview",
      icon: Building2,
      content: <CompanyOverviewTab company={company} />,
    },
    {
      key: "plan",
      label: "Plan & Limits",
      icon: CreditCard,
      content: (
        <CompanyPlanTab
          companyName={company.name}
          subscription={subscription}
          onOpenAssignPlan={() => setAssignPlanOpen(true)}
        />
      ),
    },
    {
      key: "features",
      label: "Feature Flags",
      icon: ToggleRight,
      content: <CompanyFeaturePanel companyId={company.id} companyName={company.name} />,
    },
  ];

  return (
    <div className="space-y-4">
      <CompanyDetailHeader
        company={company}
        onEdit={() => setEditOpen(true)}
        onToggleStatus={() => toggleStatus(company)}
      />

      <CompanySummaryCards company={company} members={members} subscription={subscription} />

      <AppTabs
        urlParam="tab"
        items={tabItems}
        variant="line"
        keepMounted
        className="min-w-0"
        listClassName="h-11 max-w-[calc(100vw-6rem)] justify-start gap-3 overflow-x-auto [&_button]:px-3"
      />

      <BaseForm<CompanyFormValues>
        mode="modal"
        modalSize="xl"
        title={`Edit ${company.name}`}
        open={editOpen}
        onOpenChange={setEditOpen}
        initialValues={mapCompanyToForm(company)}
        fields={companyFields}
        schema={companySchema}
        successMessage="Company updated"
        onSubmit={async (values) => {
          await updateCompanyMutation.mutateAsync({ id: company.id, values });
          await queryClient.invalidateQueries({
            queryKey: COMPANIES_QUERY_KEYS.detail(company.id),
          });
        }}
      />

      <CreateCompanyAdminModal
        target={createAdminOpen ? company : null}
        onClose={() => setCreateAdminOpen(false)}
      />

      <BaseForm<AssignSubscriptionFormValues>
        mode="modal"
        modalSize="sm"
        title={`Assign Plan — ${company.name}`}
        open={assignPlanOpen}
        onOpenChange={setAssignPlanOpen}
        initialValues={subscriptionFormValues(company.id, subscription)}
        fields={assignPlanFields}
        schema={assignSubscriptionSchema}
        successMessage="Subscription updated"
        onSubmit={async (values) => {
          await assignPlanMutation.mutateAsync({
            ...values,
            companyId: company.id,
          });
          await queryClient.invalidateQueries({
            queryKey: COMPANIES_QUERY_KEYS.detail(company.id),
          });
        }}
      />
    </div>
  );
}
