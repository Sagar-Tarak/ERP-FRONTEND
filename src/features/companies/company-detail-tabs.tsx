import { Building2, CreditCard, Globe2, MapPin, Settings2, ShieldCheck, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import type { PlatformFeature } from "@/features/feature-flags";
import { formatDate } from "@/lib/format";
import type { Company, CompanyMember, CompanySubscriptionSummary } from "./company.types";

function InfoRow({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="min-w-0 py-2.5">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 break-words text-sm font-medium text-foreground">
        {value && value.trim() ? value : "—"}
      </dd>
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
  const cards = [
    {
      label: "PEOPLE",
      value: String(members.length),
      detail: `${members.filter((member) => member.isActive).length} active members`,
      icon: Users,
    },
    {
      label: "SUBSCRIPTION",
      value: subscription?.planName ?? "No plan",
      detail: subscription ? subscription.status.replaceAll("_", " ") : "Not assigned",
      icon: CreditCard,
    },
    {
      label: "TAX REGISTRATION",
      value: company.taxNumber || "Not provided",
      detail: `Financial year starts ${company.fiscalYearStart}`,
      icon: ShieldCheck,
    },
  ];
  return (
    <div className="grid gap-2 sm:grid-cols-3">
      {cards.map(({ label, value, detail, icon: Icon }) => (
        <div
          key={label}
          className="flex min-w-0 items-center gap-3 rounded-lg border bg-card px-4 py-3"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
            <Icon className="size-4" />
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold tracking-wider text-muted-foreground">
              {label}
            </p>
            <p className="truncate text-sm font-semibold" title={value}>
              {value}
            </p>
            <p className="truncate text-xs capitalize text-muted-foreground" title={detail}>
              {detail}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

function ProfileSection({
  title,
  description,
  icon: Icon,
  fields,
}: {
  title: string;
  description: string;
  icon: typeof Building2;
  fields: { label: string; value?: string | null }[];
}) {
  return (
    <section className="overflow-hidden rounded-lg border bg-card">
      <div className="flex items-start gap-3 border-b px-4 py-3">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
          <Icon className="size-4" />
        </span>
        <div>
          <h3 className="text-sm font-semibold">{title}</h3>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
      </div>
      <dl className="grid gap-x-6 px-4 py-1 sm:grid-cols-2 lg:grid-cols-3">
        {fields.map((field) => (
          <InfoRow key={field.label} {...field} />
        ))}
      </dl>
    </section>
  );
}

export function CompanyOverviewTab({ company }: { company: Company }) {
  return (
    <div className="space-y-3">
      <div>
        <h2 className="text-base font-semibold">Company profile</h2>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Business, contact and regional information for this workspace.
        </p>
      </div>
      <ProfileSection
        title="Business details"
        description="Registration and primary contact"
        icon={Building2}
        fields={[
          { label: "Company name", value: company.name },
          { label: "Workspace slug", value: company.slug },
          { label: "GST / Tax number", value: company.taxNumber },
          { label: "Email", value: company.email },
          { label: "Phone", value: company.phone },
          { label: "Website", value: company.website },
        ]}
      />
      <ProfileSection
        title="Address"
        description="Registered company location"
        icon={MapPin}
        fields={[
          { label: "Address line 1", value: company.addressLine1 },
          { label: "Address line 2", value: company.addressLine2 },
          { label: "City", value: company.city },
          { label: "State", value: company.state },
          { label: "Postal code", value: company.postalCode },
          { label: "Country", value: company.country },
        ]}
      />
      <ProfileSection
        title="Regional settings"
        description="Defaults used by this company"
        icon={Globe2}
        fields={[
          { label: "Currency", value: company.defaultCurrency },
          { label: "Financial year starts", value: company.fiscalYearStart },
          { label: "Timezone", value: company.timezone },
          { label: "Date format", value: company.dateFormat },
        ]}
      />
    </div>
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
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold">Subscription</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Manage the plan assigned to {companyName}.
          </p>
        </div>
        <Button size="sm" onClick={onOpenAssignPlan}>
          {subscription ? "Change plan" : "Assign plan"}
        </Button>
      </div>
      <section className="overflow-hidden rounded-lg border bg-card">
        <div className="flex items-center gap-3 border-b bg-muted/20 px-4 py-4">
          <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <CreditCard className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Current plan</p>
            <p className="truncate text-base font-semibold">
              {subscription?.planName ?? "No plan assigned"}
            </p>
          </div>
          {subscription ? (
            <Badge variant="secondary" className="ml-auto capitalize">
              {subscription.status.replaceAll("_", " ")}
            </Badge>
          ) : null}
        </div>
        {subscription ? (
          <dl className="grid gap-x-6 px-4 py-2 sm:grid-cols-2 lg:grid-cols-4">
            <InfoRow label="Monthly price" value={`₹${subscription.monthlyPrice}`} />
            <InfoRow label="Yearly price" value={`₹${subscription.yearlyPrice}`} />
            <InfoRow
              label="Period start"
              value={
                subscription.currentPeriodStart
                  ? formatDate(subscription.currentPeriodStart)
                  : undefined
              }
            />
            <InfoRow
              label="Period end"
              value={
                subscription.currentPeriodEnd
                  ? formatDate(subscription.currentPeriodEnd)
                  : undefined
              }
            />
          </dl>
        ) : (
          <p className="px-4 py-6 text-sm text-muted-foreground">
            Assign a plan to set up this company's subscription.
          </p>
        )}
      </section>
    </div>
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
    <div className="space-y-3">
      <div>
        <h2 className="text-base font-semibold">Feature flags</h2>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Control feature availability for {companyName}.
        </p>
      </div>
      <section className="overflow-hidden rounded-lg border bg-card">
        <div className="flex items-center gap-2 border-b bg-muted/20 px-4 py-3">
          <Settings2 className="size-4 text-primary" />
          <h3 className="text-sm font-semibold">Available features</h3>
          <Badge variant="secondary" className="ml-auto">
            {features.length}
          </Badge>
        </div>
        {features.length === 0 ? (
          <p className="px-4 py-8 text-sm text-muted-foreground">
            No global feature flags have been defined.
          </p>
        ) : (
          <div className="divide-y">
            {features.map((feature) => {
              const enabled = overrideMap.get(feature.key) ?? feature.defaultValue;
              return (
                <div
                  key={feature.key}
                  className="flex items-center justify-between gap-4 px-4 py-3"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium">{feature.name}</span>
                      <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                        {feature.key}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {overrideMap.has(feature.key) ? "Custom" : "Default"}
                      </span>
                    </div>
                    {feature.description ? (
                      <p className="mt-1 text-xs text-muted-foreground">{feature.description}</p>
                    ) : null}
                  </div>
                  <Switch
                    aria-label={`Enable ${feature.name}`}
                    checked={enabled}
                    disabled={isPending}
                    onCheckedChange={(checked) => onToggleFeature(feature, checked)}
                  />
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
