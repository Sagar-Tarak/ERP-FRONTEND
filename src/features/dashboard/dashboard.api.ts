import { useQuery } from "@tanstack/react-query";
import type { Company } from "@/features/companies";
import { api } from "@/services/api";
import type { ApiEnvelope } from "@/types";

export interface PlatformStats {
  totalCompanies: number;
  activeCompanies: number;
  suspendedCompanies: number;
  totalUsers: number;
  pendingInvitations: number;
  recentCompanies: Company[];
}

export const DASHBOARD_QUERY_KEYS = {
  stats: ["dashboard", "platform-stats"] as const,
};

export async function fetchPlatformStats(): Promise<PlatformStats> {
  const { data } = await api.get<ApiEnvelope<PlatformStats>>("/companies/stats");
  return data.data;
}

export function usePlatformStatsQuery() {
  return useQuery({
    queryKey: DASHBOARD_QUERY_KEYS.stats,
    queryFn: fetchPlatformStats,
  });
}
