import { useQuery } from "@tanstack/react-query";
import { api } from "@/services/api";
import type { ApiEnvelope } from "@/types";
import type { AuditLogEntry } from "./audit-log.types";

export const AUDIT_LOGS_KEYS = {
  all: ["platform", "audit-logs"] as const,
};

export async function fetchAuditLogs(): Promise<AuditLogEntry[]> {
  const { data } = await api.get<ApiEnvelope<AuditLogEntry[]>>("/platform/audit-logs");
  return data.data;
}

export function useAuditLogsQuery() {
  return useQuery({
    queryKey: AUDIT_LOGS_KEYS.all,
    queryFn: fetchAuditLogs,
  });
}
