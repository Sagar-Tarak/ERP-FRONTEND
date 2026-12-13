import { useQuery } from "@tanstack/react-query";
import type { Company } from "@/features/companies";
import { getApi } from "@/services/api";

export interface PlatformStats {
  totalCompanies: number;
  activeCompanies: number;
  suspendedCompanies: number;
  totalUsers: number;
  pendingInvitations: number;
  recentCompanies: Company[];
}

export const DASHBOARD_QUERY_KEYS = {
  all: ["dashboard"] as const,
  stats: ["dashboard", "stats"] as const,
};

export async function fetchPlatformStats(): Promise<PlatformStats> {
  return getApi<PlatformStats>("/companies/stats");
}

export function usePlatformStatsQuery() {
  return useQuery({
    queryKey: DASHBOARD_QUERY_KEYS.stats,
    queryFn: fetchPlatformStats,
  });
}
