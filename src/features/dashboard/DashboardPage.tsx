import { useMemo } from "react";
import { useNavigate } from "react-router";
import {
  ArrowRight,
  Ban,
  Building2,
  CheckCircle2,
  MailPlus,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, Label, Pie, PieChart, XAxis, YAxis } from "recharts";
import { StatusBadge } from "@/components/common";
import { createDataTableColumnHelper, DataTable } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import { ROUTES } from "@/constants";
import type { Company } from "@/features/companies";
import { useAuth } from "@/hooks";
import { formatDate } from "@/lib/format";
import { useAppStore } from "@/stores";
import { usePlatformStatsQuery } from "./dashboard.api";

const col = createDataTableColumnHelper<Company>();
const EMPTY_COMPANIES: Company[] = [];

const statusChartConfig = {
  active: { label: "Active", color: "var(--chart-2)" },
  suspended: { label: "Suspended", color: "var(--chart-3)" },
} satisfies ChartConfig;

const overviewChartConfig = {
  count: { label: "Count", color: "var(--chart-1)" },
} satisfies ChartConfig;

interface KpiCardData {
  title: string;
  value: number;
  subtitle: string;
  icon: LucideIcon;
  iconBg: string;
  badge: string;
}

function buildKpiCards(counts: {
  totalCompanies: number;
  activeCompanies: number;
  suspendedCompanies: number;
  pendingInvitations: number;
  totalUsers: number;
}): KpiCardData[] {
  const { totalCompanies, activeCompanies, suspendedCompanies, pendingInvitations, totalUsers } =
    counts;
  return [
    {
      title: "Total Companies",
      value: totalCompanies,
      subtitle: "Registered tenant workspaces",
      icon: Building2,
      iconBg: "bg-primary/10 text-primary",
      badge: `${activeCompanies} active`,
    },
    {
      title: "Active Companies",
      value: activeCompanies,
      subtitle: "Currently operational",
      icon: CheckCircle2,
      iconBg: "bg-emerald-500/12 text-emerald-600",
      badge: totalCompanies > 0 ? `${Math.round((activeCompanies / totalCompanies) * 100)}%` : "0%",
    },
    {
      title: "Total Users",
      value: totalUsers,
      subtitle: `${pendingInvitations} pending invites`,
      icon: Users,
      iconBg: "bg-sky-500/12 text-sky-600",
      badge: "Platform-wide",
    },
    {
      title: "Suspended / Invites",
      value: suspendedCompanies,
      subtitle: `${pendingInvitations} awaiting acceptance`,
      icon: pendingInvitations > 0 ? MailPlus : Ban,
      iconBg: "bg-amber-500/12 text-amber-600",
      badge: suspendedCompanies === 0 ? "Healthy" : "Attention",
    },
  ];
}

function KpiCard({ card, isLoading }: { card: KpiCardData; isLoading: boolean }) {
  const Icon = card.icon;
  return (
    <Card className="gap-3 py-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 px-4 pb-0">
        <CardDescription className="text-[11px] font-medium uppercase tracking-wider">
          {card.title}
        </CardDescription>
        <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${card.iconBg}`}>
          <Icon className="h-4 w-4" />
        </div>
      </CardHeader>
      <CardContent className="px-4">
        {isLoading ? (
          <Skeleton className="h-7 w-16" />
        ) : (
          <div className="text-2xl font-bold tracking-tight tabular-nums">{card.value}</div>
        )}
      </CardContent>
      <CardFooter className="flex items-center justify-between px-4 pt-0 text-xs text-muted-foreground">
        <span className="truncate">{card.subtitle}</span>
        <Badge variant="secondary" className="text-[10px]">
          {card.badge}
        </Badge>
      </CardFooter>
    </Card>
  );
}

interface ChartsData {
  overviewBarData: { metric: string; count: number }[];
  statusPieData: { status: string; count: number; fill: string }[];
  totalCompanies: number;
  isLoading: boolean;
}

function ChartsSection({ overviewBarData, statusPieData, totalCompanies, isLoading }: ChartsData) {
  return (
    <div className="grid gap-4 lg:grid-cols-7">
      <Card className="lg:col-span-4">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold">Platform Metrics</CardTitle>
          <CardDescription className="text-xs">
            Summary across companies, users, and pending invitations
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-[220px] w-full rounded-lg" />
          ) : (
            <ChartContainer config={overviewChartConfig} className="h-[220px] w-full">
              <BarChart data={overviewBarData} margin={{ top: 10, left: -16 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="metric" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar
                  dataKey="count"
                  fill="var(--color-count)"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={44}
                />
              </BarChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>

      <Card className="lg:col-span-3">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold">Company Status</CardTitle>
          <CardDescription className="text-xs">
            Active vs. suspended tenant workspaces
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-[220px] w-full rounded-lg" />
          ) : statusPieData.length === 0 ? (
            <div className="flex h-[220px] items-center justify-center text-xs text-muted-foreground">
              No companies created yet
            </div>
          ) : (
            <ChartContainer config={statusChartConfig} className="mx-auto h-[220px] w-full">
              <PieChart>
                <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
                <Pie
                  data={statusPieData}
                  dataKey="count"
                  nameKey="status"
                  innerRadius={52}
                  outerRadius={78}
                  strokeWidth={3}
                >
                  {statusPieData.map((entry) => (
                    <Cell key={entry.status} fill={entry.fill} />
                  ))}
                  <Label
                    content={({ viewBox }) => {
                      if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                        return (
                          <text
                            x={viewBox.cx}
                            y={viewBox.cy}
                            textAnchor="middle"
                            dominantBaseline="middle"
                          >
                            <tspan
                              x={viewBox.cx}
                              y={viewBox.cy}
                              className="fill-foreground text-2xl font-bold tabular-nums"
                            >
                              {totalCompanies}
                            </tspan>
                            <tspan
                              x={viewBox.cx}
                              y={(viewBox.cy ?? 0) + 18}
                              className="fill-muted-foreground text-[11px]"
                            >
                              Companies
                            </tspan>
                          </text>
                        );
                      }
                      return null;
                    }}
                  />
                </Pie>
                <ChartLegend content={<ChartLegendContent nameKey="status" />} />
              </PieChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function CompanyWorkspaceDashboard() {
  const { user } = useAuth();
  const activeCompanyId = useAppStore((s) => s.activeCompanyId);
  const companies = user?.companies ?? [];
  const activeCompany = companies.find((c) => c.id === activeCompanyId) ?? companies[0] ?? null;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          {activeCompany ? activeCompany.name : "Company Workspace"}
        </h1>
        <p className="text-xs text-muted-foreground">
          Welcome back, {user?.name ?? "User"}. Your company workspace is active and ready.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="text-[11px] font-medium uppercase tracking-wider">
              Active Company
            </CardDescription>
            <CardTitle className="text-base">{activeCompany?.name ?? "Not Assigned"}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {activeCompany ? `Slug: ${activeCompany.slug}` : "Contact your administrator."}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="text-[11px] font-medium uppercase tracking-wider">
              Your Role
            </CardDescription>
            <CardTitle className="text-base capitalize">
              {(activeCompany?.role ?? user?.roles[0] ?? "user").replace(/_/g, " ")}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Role-based access active for this workspace
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="text-[11px] font-medium uppercase tracking-wider">
              Fiscal Year
            </CardDescription>
            <CardTitle className="text-base">
              Starts {activeCompany?.fiscalYearStart ?? "04-01"}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Active company accounting cycle
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function SuperAdminDashboard() {
  const navigate = useNavigate();
  const { data: stats, isLoading, isFetching, error, refetch } = usePlatformStatsQuery();

  const totalCompanies = stats?.totalCompanies ?? 0;
  const activeCompanies = stats?.activeCompanies ?? 0;
  const suspendedCompanies = stats?.suspendedCompanies ?? 0;
  const pendingInvitations = stats?.pendingInvitations ?? 0;
  const totalUsers = stats?.totalUsers ?? 0;

  const kpiCards = useMemo(
    () =>
      buildKpiCards({
        totalCompanies,
        activeCompanies,
        suspendedCompanies,
        pendingInvitations,
        totalUsers,
      }),
    [activeCompanies, pendingInvitations, suspendedCompanies, totalCompanies, totalUsers],
  );

  const overviewBarData = useMemo(
    () => [
      { metric: "Companies", count: totalCompanies },
      { metric: "Active", count: activeCompanies },
      { metric: "Suspended", count: suspendedCompanies },
      { metric: "Users", count: totalUsers },
      { metric: "Invites", count: pendingInvitations },
    ],
    [activeCompanies, pendingInvitations, suspendedCompanies, totalCompanies, totalUsers],
  );

  const statusPieData = useMemo(
    () =>
      [
        { status: "active", count: activeCompanies, fill: "var(--color-active)" },
        { status: "suspended", count: suspendedCompanies, fill: "var(--color-suspended)" },
      ].filter((d) => d.count > 0),
    [activeCompanies, suspendedCompanies],
  );

  const columns = useMemo(
    () =>
      col.columns([
        col.accessor("name", { header: "Company Name", size: 220 }),
        col.accessor("slug", { header: "Slug", size: 160 }),
        col.accessor("email", { header: "Email", size: 200 }),
        col.accessor("isActive", {
          header: "Status",
          size: 110,
          cell: ({ getValue }) => <StatusBadge status={getValue() ? "active" : "suspended"} />,
        }),
        col.accessor("createdAt", {
          header: "Created",
          size: 120,
          cell: ({ getValue }) => formatDate(getValue()),
        }),
      ]),
    [],
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">
            Platform Overview
          </h1>
          <p className="text-xs text-muted-foreground">
            Monitor tenant companies, user onboarding, and platform health.
          </p>
        </div>
        <Button type="button" size="sm" onClick={() => navigate(ROUTES.COMPANIES)}>
          Manage Companies
          <ArrowRight className="h-3.5 w-3.5" />
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map((card) => (
          <KpiCard key={card.title} card={card} isLoading={isLoading} />
        ))}
      </div>

      <ChartsSection
        overviewBarData={overviewBarData}
        statusPieData={statusPieData}
        totalCompanies={totalCompanies}
        isLoading={isLoading}
      />

      <DataTable<Company>
        title="Recent Companies"
        data={stats?.recentCompanies ?? EMPTY_COMPANIES}
        columns={columns}
        getRowId={(row) => row.id}
        virtualized={false}
        enablePagination={false}
        enableGlobalFilter={false}
        enableColumnVisibility={false}
        isLoading={isLoading}
        isRefreshing={isFetching}
        error={error}
        onRefresh={() => void refetch()}
        maxHeight={300}
      />
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const isSuperAdmin = Boolean(user?.isSuperAdmin || user?.roles.includes("SUPER_ADMIN"));

  return isSuperAdmin ? <SuperAdminDashboard /> : <CompanyWorkspaceDashboard />;
}
