import { CompanyAccessTab } from "@/features/access/CompanyAccessTab";
import { useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Building2, CreditCard, Pencil, Power, ToggleRight, Users } from "lucide-react";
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
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <Button variant="outline" size="icon-sm" asChild>
          <Link to="/companies" aria-label="Back to companies">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-semibold tracking-tight">{company.name}</h1>
            <StatusBadge status={company.isActive ? "active" : "suspended"} />
          </div>
          <p className="text-xs text-muted-foreground">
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
  );
}

export default function CompanyDetailPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const notify = useNotify();

  const [editOpen, setEditOpen] = useState(false);
  const [createAdminOpen, setCreateAdminOpen] = useState(false);
  const [assignPlanOpen, setAssignPlanOpen] = useState(false);

  const detailsQuery = useCompanyDetailsQuery(id);
  const plansQuery = usePlansQuery();
  const featuresQuery = useFeaturesQuery();
  const overridesQuery = useCompanyOverridesQuery(id ?? null);

  const updateCompanyMutation = useUpdateCompanyMutation();
  const assignPlanMutation = useAssignSubscriptionMutation();
  const upsertOverrideMutation = useUpsertOverrideMutation();

  const details = detailsQuery.data;
  const company = details?.company;
  const members = details?.members ?? [];
  const subscription = details?.subscription ?? null;

  const { toggleStatus } = useToggleCompanyStatus();

  const overrideMap = useMemo(() => {
    const map = new Map<string, boolean>();
    for (const o of overridesQuery.data ?? []) {
      map.set(o.featureKey, o.isEnabled);
    }
    return map;
  }, [overridesQuery.data]);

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
        </AlertDescription>
      </Alert>
    );
  }

  const tabItems: AppTabItem[] = [
    {
      key: "access",
      label: "Access & Audit",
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
      content: (
        <CompanyFeaturesTab
          companyName={company.name}
          features={featuresQuery.data ?? []}
          overrideMap={overrideMap}
          isPending={upsertOverrideMutation.isPending}
          onToggleFeature={async (feature, checked) => {
            try {
              await upsertOverrideMutation.mutateAsync({
                companyId: company.id,
                featureKey: feature.key,
                isEnabled: checked,
              });
              notify.success(`${feature.name} ${checked ? "enabled" : "disabled"}`);
            } catch (err) {
              notify.error(getApiErrorMessage(err));
            }
          }}
        />
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <CompanyDetailHeader
        company={company}
        onEdit={() => setEditOpen(true)}
        onToggleStatus={() => toggleStatus(company)}
      />

      <CompanySummaryCards company={company} members={members} subscription={subscription} />

      <AppTabs urlParam="tab" items={tabItems} />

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
