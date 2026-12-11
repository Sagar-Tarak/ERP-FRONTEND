import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { AppTabs, type AppTabItem } from "@/components/common";
import { DataTable } from "@/components/data-table";
import { BaseForm } from "@/components/form";
import { ResourcePage } from "@/components/page";
import { Button } from "@/components/ui/button";
import { useCompaniesQuery } from "@/features/companies";
import { buildAssignPlanFields, planResourceConfig, subColumns } from "./plan-config";
import {
  assignSubscriptionSchema,
  type AssignSubscriptionFormValues,
  type PlanFormValues,
} from "./plan.schema";
import type { CompanySubscription, Plan } from "./plan.types";
import {
  plansApi,
  useAssignSubscriptionMutation,
  usePlansQuery,
  useSubscriptionsQuery,
} from "./plans.api";

const EMPTY_SUBS: CompanySubscription[] = [];

export default function PlansPage() {
  const [assignOpen, setAssignOpen] = useState(false);

  const plansQuery = usePlansQuery();
  const subsQuery = useSubscriptionsQuery();
  const companiesQuery = useCompaniesQuery();
  const assignSubMutation = useAssignSubscriptionMutation();

  const assignFields = useMemo(
    () => buildAssignPlanFields(companiesQuery.data ?? [], plansQuery.data ?? []),
    [companiesQuery.data, plansQuery.data],
  );

  const tabItems = useMemo<AppTabItem[]>(
    () => [
      {
        key: "plans",
        label: "Plans",
        badge: plansQuery.data?.length,
        content: <ResourcePage<Plan, PlanFormValues> config={planResourceConfig} api={plansApi} />,
      },
      {
        key: "subscriptions",
        label: "Company Subscriptions",
        badge: subsQuery.data?.length,
        content: (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold tracking-tight">Company Subscriptions</h2>
                <p className="text-xs text-muted-foreground">
                  Assign or update SaaS plans for tenant companies.
                </p>
              </div>
              <Button type="button" size="sm" onClick={() => setAssignOpen(true)}>
                <Plus className="h-4 w-4" />
                Assign Plan
              </Button>
            </div>

            <DataTable<CompanySubscription>
              data={subsQuery.data ?? EMPTY_SUBS}
              columns={subColumns}
              getRowId={(row) => row.id}
              isLoading={subsQuery.isLoading}
              isRefreshing={subsQuery.isFetching}
              error={subsQuery.error}
              onRefresh={() => void subsQuery.refetch()}
              searchPlaceholder="Search company or plan..."
            />

            <BaseForm<AssignSubscriptionFormValues>
              mode="modal"
              modalSize="md"
              title="Assign Subscription Plan"
              open={assignOpen}
              onOpenChange={setAssignOpen}
              fields={assignFields}
              schema={assignSubscriptionSchema}
              successMessage="Subscription updated"
              onSubmit={(values) => assignSubMutation.mutateAsync(values)}
            />
          </div>
        ),
      },
    ],
    [assignFields, assignOpen, assignSubMutation, plansQuery.data?.length, subsQuery],
  );

  return <AppTabs urlParam="tab" items={tabItems} />;
}
