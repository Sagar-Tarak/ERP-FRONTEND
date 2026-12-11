import { CreditCard, ShieldCheck, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import type { PlatformFeature } from "@/features/feature-flags";
import { formatDate } from "@/lib/format";
import type { Company, CompanyMember, CompanySubscriptionSummary } from "./company.types";

function InfoRow({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-sm font-medium text-foreground">
        {value && value.trim().length > 0 ? value : "—"}
      </span>
    </div>
  );
}

export function CompanySummaryCards({
  company,
  members,
  subscription,
}: {
  company: Company;
  members: CompanyMember[];
  subscription: CompanySubscriptionSummary | null;
}) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardDescription>Users & Admins</CardDescription>
          <Users className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-semibold">{members.length}</div>
          <p className="text-xs text-muted-foreground">
            {members.filter((m) => m.isActive).length} active members
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardDescription>Current Plan</CardDescription>
          <CreditCard className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-semibold">
            {subscription ? subscription.planName : "No Plan"}
          </div>
          <p className="text-xs text-muted-foreground">
            {subscription ? `Status: ${subscription.status}` : "Assign a subscription plan"}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardDescription>Tax & Fiscal</CardDescription>
          <ShieldCheck className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-semibold">{company.taxNumber || "—"}</div>
          <p className="text-xs text-muted-foreground">
            FY starts {company.fiscalYearStart} • {company.timezone}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export function CompanyOverviewTab({ company }: { company: Company }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Company Profile</CardTitle>
        <CardDescription>Registered business and contact details</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <InfoRow label="Company Name" value={company.name} />
        <InfoRow label="Email" value={company.email} />
        <InfoRow label="Phone" value={company.phone} />
        <InfoRow label="GST / Tax Number" value={company.taxNumber} />
        <InfoRow label="Website" value={company.website} />
        <InfoRow label="Address Line 1" value={company.addressLine1} />
        <InfoRow label="Address Line 2" value={company.addressLine2} />
        <InfoRow label="City" value={company.city} />
        <InfoRow label="State" value={company.state} />
        <InfoRow label="Postal Code" value={company.postalCode} />
        <InfoRow label="Timezone" value={company.timezone} />
        <InfoRow label="Date Format" value={company.dateFormat} />
      </CardContent>
    </Card>
  );
}

export function CompanyPlanTab({
  companyName,
  subscription,
  onOpenAssignPlan,
}: {
  companyName: string;
  subscription: CompanySubscriptionSummary | null;
  onOpenAssignPlan: () => void;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-base">Subscription & Usage Limits</CardTitle>
          <CardDescription>Manage the plan assigned to {companyName}</CardDescription>
        </div>
        <Button size="sm" onClick={onOpenAssignPlan}>
          {subscription ? "Change Plan" : "Assign Plan"}
        </Button>
      </CardHeader>
      <CardContent>
        {subscription ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <InfoRow label="Plan" value={subscription.planName} />
            <InfoRow label="Status" value={subscription.status} />
            <InfoRow label="Monthly Price" value={`₹${subscription.monthlyPrice}`} />
            <InfoRow label="Yearly Price" value={`₹${subscription.yearlyPrice}`} />
            <InfoRow
              label="Period Start"
              value={
                subscription.currentPeriodStart ? formatDate(subscription.currentPeriodStart) : "—"
              }
            />
            <InfoRow
              label="Period End"
              value={
                subscription.currentPeriodEnd ? formatDate(subscription.currentPeriodEnd) : "—"
              }
            />
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            No subscription assigned yet. Click &ldquo;Assign Plan&rdquo; to attach a plan.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

export function CompanyFeaturesTab({
  companyName,
  features,
  overrideMap,
  isPending,
  onToggleFeature,
}: {
  companyName: string;
  features: PlatformFeature[];
  overrideMap: Map<string, boolean>;
  isPending: boolean;
  onToggleFeature: (feature: PlatformFeature, checked: boolean) => void;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Module Feature Flags</CardTitle>
        <CardDescription>Enable or disable specific ERP modules for {companyName}</CardDescription>
      </CardHeader>
      <CardContent className="divide-y">
        {features.length === 0 ? (
          <p className="py-4 text-sm text-muted-foreground">
            No global feature flags defined yet. Add them in Feature Flags.
          </p>
        ) : (
          features.map((feature) => {
            const enabled = overrideMap.get(feature.key) ?? feature.defaultValue;
            return (
              <div key={feature.key} className="flex items-center justify-between gap-4 py-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{feature.name}</span>
                    <Badge variant="outline" className="font-mono text-xs">
                      {feature.key}
                    </Badge>
                  </div>
                  {feature.description ? (
                    <p className="text-xs text-muted-foreground">{feature.description}</p>
                  ) : null}
                </div>
                <Switch
                  checked={enabled}
                  disabled={isPending}
                  onCheckedChange={(checked) => onToggleFeature(feature, checked)}
                />
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
